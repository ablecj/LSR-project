// src/app/api/contact/route.ts
import { NextRequest, NextResponse } from "next/server";
import { isMailConfigured } from "@/lib/email/transporter";
import { sendInquiryEmails } from "@/lib/email/sendEmail";
import {
  contactApiRequestSchema,
  extractFieldErrors,
  generateRequestId,
  normalizeValidatedInquiry,
} from "@/lib/email/validation";
import type { ContactApiResponse } from "@/types/email";

/**
 * Nodemailer requires the Node.js runtime for TCP/TLS SMTP sockets.
 * Note: If deploying to Cloudflare Workers / Pages Functions without Node.js SMTP sockets,
 * set MAIL_PROVIDER=resend (or another HTTP transactional email API) in transporter.ts.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 16_384; // 16 KB max payload size
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_MAX_TRACKED_IPS = 1000;

const ipRequestLog = new Map<string, number[]>();

function getClientIp(request: NextRequest): string {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();

  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();

  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  return "local";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();

  if (ipRequestLog.size > RATE_LIMIT_MAX_TRACKED_IPS) {
    for (const [key, times] of ipRequestLog.entries()) {
      const valid = times.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
      if (valid.length === 0) {
        ipRequestLog.delete(key);
      } else {
        ipRequestLog.set(key, valid);
      }
    }
  }

  const timestamps = ipRequestLog.get(ip) || [];
  const recent = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequestLog.set(ip, recent);
    return true;
  }

  recent.push(now);
  ipRequestLog.set(ip, recent);
  return false;
}

function isAllowedOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Same-origin or non-browser requests without Origin header

  const configuredOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((o) => o.trim().toLowerCase())
    .filter(Boolean);

  if (configuredOrigins.includes(origin.toLowerCase())) {
    return true;
  }

  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return true;

  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}

async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp: string
): Promise<boolean> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secretKey) return true; // Turnstile not enabled in this environment

  if (!token || token.trim().length === 0) {
    return false;
  }

  try {
    const formData = new URLSearchParams();
    formData.set("secret", secretKey);
    formData.set("response", token.trim());
    if (remoteIp && remoteIp !== "local") {
      formData.set("remoteip", remoteIp);
    }

    const verifyResponse = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
      }
    );

    if (!verifyResponse.ok) {
      return false;
    }

    const result = (await verifyResponse.json()) as { success?: boolean };
    return result.success === true;
  } catch {
    return false;
  }
}

function jsonResponse(
  body: ContactApiResponse,
  status: number,
  extraHeaders?: Record<string, string>
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

export async function POST(request: NextRequest) {
  const requestId = generateRequestId();

  // 1. Validate request origin against host / ALLOWED_ORIGINS
  if (!isAllowedOrigin(request)) {
    console.warn("[CONTACT_FORBIDDEN_ORIGIN]", { requestId });
    return jsonResponse({ ok: false, code: "FORBIDDEN_ORIGIN" }, 403);
  }

  // 2. Enforce rate limiting per client IP
  const clientIp = getClientIp(request);
  if (isRateLimited(clientIp)) {
    console.warn("[CONTACT_RATE_LIMITED]", { requestId });
    return jsonResponse({ ok: false, code: "RATE_LIMITED" }, 429, {
      "Retry-After": String(Math.ceil(RATE_LIMIT_WINDOW_MS / 1000)),
    });
  }

  // 3. Enforce request body size limit before JSON parsing
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredBytes = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(declaredBytes) && declaredBytes > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, code: "VALIDATION_ERROR" }, 413);
    }
  }

  let rawBodyText: string;
  try {
    rawBodyText = await request.text();
  } catch {
    return jsonResponse({ ok: false, code: "VALIDATION_ERROR" }, 400);
  }

  if (Buffer.byteLength(rawBodyText, "utf8") > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, code: "VALIDATION_ERROR" }, 413);
  }

  let rawJson: unknown;
  try {
    rawJson = JSON.parse(rawBodyText);
  } catch {
    return jsonResponse({ ok: false, code: "VALIDATION_ERROR" }, 400);
  }

  // 4. Validate structured payload using strict Zod schemas per formType
  const parsed = contactApiRequestSchema.safeParse(rawJson);
  if (!parsed.success) {
    return jsonResponse(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        fieldErrors: extractFieldErrors(parsed.error),
      },
      400
    );
  }

  // 5. Honeypot spam protection: reject if hidden field is populated
  if (parsed.data.websiteUrl && parsed.data.websiteUrl.trim().length > 0) {
    console.warn("[CONTACT_SPAM_HONEYPOT]", {
      requestId,
      formType: parsed.data.formType,
    });
    return jsonResponse({ ok: false, code: "VALIDATION_ERROR" }, 400);
  }

  // 6. Optional Cloudflare Turnstile verification
  const turnstileValid = await verifyTurnstileToken(
    parsed.data.turnstileToken,
    clientIp
  );
  if (!turnstileValid) {
    console.warn("[CONTACT_TURNSTILE_FAILED]", {
      requestId,
      formType: parsed.data.formType,
    });
    return jsonResponse({ ok: false, code: "TURNSTILE_FAILED" }, 400);
  }

  // 7. Honest configuration check: never fabricate success when mail env vars are missing
  if (!isMailConfigured()) {
    console.error("[CONTACT_CONFIGURATION_REQUIRED]", {
      requestId,
      formType: parsed.data.formType,
      hasMailUser: Boolean(process.env.MAIL_USER?.trim()),
      hasMailAppPassword: Boolean(process.env.MAIL_APP_PASSWORD?.replace(/\s+/g, "")),
      hasOAuth2: Boolean(
        process.env.MAIL_OAUTH_CLIENT_ID?.trim() &&
          process.env.MAIL_OAUTH_CLIENT_SECRET?.trim() &&
          process.env.MAIL_OAUTH_REFRESH_TOKEN?.trim()
      ),
      provider: (process.env.MAIL_PROVIDER || "smtp").trim().toLowerCase(),
    });
    return jsonResponse({ ok: false, code: "CONFIGURATION_REQUIRED" }, 503);
  }

  // 8. Normalize and execute centralized email transactions
  try {
    const inquiry = normalizeValidatedInquiry(parsed.data, requestId);
    const result = await sendInquiryEmails(inquiry);

    if (!result.ok) {
      if (result.code === "SMTP_CONFIG_MISSING") {
        return jsonResponse({ ok: false, code: "CONFIGURATION_REQUIRED" }, 503);
      }
      return jsonResponse({ ok: false, code: "SERVER_ERROR" }, 502);
    }

    return jsonResponse(
      {
        ok: true,
        code: "SUCCESS",
        acknowledgementSent: result.acknowledgementSent,
      },
      200
    );
  } catch (error) {
    console.error("[CONTACT_UNEXPECTED_ERROR]", {
      requestId,
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
    return jsonResponse({ ok: false, code: "SERVER_ERROR" }, 500);
  }
}