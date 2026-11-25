// src/lib/email/transporter.ts
import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import type {
  EmailDeliveryErrorCode,
  MailTransportAdapter,
  MailTransportSendResult,
  OutboundMailPayload,
} from "@/types/email";

export interface SmtpMailConfig {
  provider: "smtp";
  host: string;
  port: number;
  secure: boolean;
  user: string;
  authMode: "app-password" | "oauth2";
  appPassword?: string;
  oauthClientId?: string;
  oauthClientSecret?: string;
  oauthRefreshToken?: string;
  oauthAccessToken?: string;
  fromName: string;
  fromEmail: string;
  toEmail: string;
}

export interface ResendMailConfig {
  provider: "resend";
  apiKey: string;
  fromName: string;
  fromEmail: string;
  toEmail: string;
}

export type ResolvedMailConfig = SmtpMailConfig | ResendMailConfig;

const globalForMail = globalThis as unknown as {
  __lrsSmtpTransporter?: Transporter;
  __lrsSmtpTransporterKey?: string;
};

function parseBooleanEnv(value: string | undefined, fallback: boolean): boolean {
  if (!value) return fallback;
  const normalized = value.trim().toLowerCase();
  if (normalized === "true" || normalized === "1") return true;
  if (normalized === "false" || normalized === "0") return false;
  return fallback;
}

/**
 * Resolves mail transport configuration strictly from server-side environment variables.
 * Supports:
 * 1. Google Workspace SMTP with App Password (default)
 * 2. Google Workspace SMTP with OAuth 2.0 (when App Passwords are disabled by org policy)
 * 3. Optional HTTP-based Resend provider (MAIL_PROVIDER=resend) for Cloudflare Workers runtimes
 *    where outbound raw SMTP TCP sockets are unavailable.
 */
export function resolveMailConfig(): ResolvedMailConfig | null {
  const requestedProvider = (process.env.MAIL_PROVIDER || "smtp")
    .trim()
    .toLowerCase();
  const fromName =
    process.env.MAIL_FROM_NAME?.trim() || "LRS Legal & Relocation Services";
  const defaultBusinessEmail = "gilby@lrs-global.com";

  if (requestedProvider === "resend") {
    const apiKey = process.env.RESEND_API_KEY?.trim();
    if (!apiKey) return null;

    const fromEmail =
      process.env.MAIL_USER?.trim() || defaultBusinessEmail;
    const toEmail =
      process.env.MAIL_TO?.trim() || fromEmail;

    return {
      provider: "resend",
      apiKey,
      fromName,
      fromEmail,
      toEmail,
    };
  }

  const host = process.env.MAIL_HOST?.trim() || "smtp.gmail.com";
  const rawPort = Number.parseInt(process.env.MAIL_PORT?.trim() || "465", 10);
  const port = Number.isFinite(rawPort) && rawPort > 0 ? rawPort : 465;
  const secure = parseBooleanEnv(process.env.MAIL_SECURE, port === 465);
  const user = process.env.MAIL_USER?.trim() || "";
  const toEmail = process.env.MAIL_TO?.trim() || user || defaultBusinessEmail;

  const appPassword = process.env.MAIL_APP_PASSWORD?.replace(/\s+/g, "");
  const oauthClientId = process.env.MAIL_OAUTH_CLIENT_ID?.trim();
  const oauthClientSecret = process.env.MAIL_OAUTH_CLIENT_SECRET?.trim();
  const oauthRefreshToken = process.env.MAIL_OAUTH_REFRESH_TOKEN?.trim();
  const oauthAccessToken = process.env.MAIL_OAUTH_ACCESS_TOKEN?.trim();

  if (!user) {
    return null;
  }

  if (appPassword) {
    return {
      provider: "smtp",
      host,
      port,
      secure,
      user,
      authMode: "app-password",
      appPassword,
      fromName,
      fromEmail: user,
      toEmail,
    };
  }

  if (oauthClientId && oauthClientSecret && oauthRefreshToken) {
    return {
      provider: "smtp",
      host,
      port,
      secure,
      user,
      authMode: "oauth2",
      oauthClientId,
      oauthClientSecret,
      oauthRefreshToken,
      oauthAccessToken,
      fromName,
      fromEmail: user,
      toEmail,
    };
  }

  return null;
}

export function isMailConfigured(): boolean {
  return resolveMailConfig() !== null;
}

export function formatSenderHeader(fromName: string, fromEmail: string): string {
  const safeName = fromName.replace(/[\r\n"]/g, "").trim();
  const safeEmail = fromEmail.replace(/[\r\n<>]/g, "").trim();
  return `"${safeName}" <${safeEmail}>`;
}

/**
 * Creates or reuses a cached Nodemailer SMTP transporter for Node.js runtimes.
 */
export function getSmtpTransporter(config: SmtpMailConfig): Transporter {
  const cacheKey = `${config.host}:${config.port}:${config.secure}:${config.user}:${config.authMode}`;

  if (
    globalForMail.__lrsSmtpTransporter &&
    globalForMail.__lrsSmtpTransporterKey === cacheKey
  ) {
    return globalForMail.__lrsSmtpTransporter;
  }

  const auth =
    config.authMode === "oauth2"
      ? {
          type: "OAuth2" as const,
          user: config.user,
          clientId: config.oauthClientId,
          clientSecret: config.oauthClientSecret,
          refreshToken: config.oauthRefreshToken,
          accessToken: config.oauthAccessToken,
        }
      : {
          user: config.user,
          pass: config.appPassword,
        };

  // const transporter = nodemailer.createTransport({
  //   host: config.host,
  //   port: config.port,
  //   secure: config.secure,
  //   auth,
  //   connectionTimeout: 10_000,
  //   greetingTimeout: 10_000,
  //   socketTimeout: 15_000,
  //   tls: {
  //     minVersion: "TLSv1.2",
  //   },
  // });

  // new nodemailer transporter
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth,
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 20_000,
    // Force IPv4 so Windows/Node.js does not stall on IPv6 SMTP routes
    ...({ family: 4 } as Record<string, unknown>),
    tls: {
      servername: config.host,
      minVersion: "TLSv1.2",
    },
  });

  globalForMail.__lrsSmtpTransporter = transporter;
  globalForMail.__lrsSmtpTransporterKey = cacheKey;
  return transporter;
}

/**
 * Returns the active transport adapter (Nodemailer SMTP by default, or Resend HTTP API
 * when MAIL_PROVIDER=resend is selected for Cloudflare Workers deployments).
 */
export function getMailTransportAdapter(): {
  config: ResolvedMailConfig;
  adapter: MailTransportAdapter;
} | null {
  const config = resolveMailConfig();
  if (!config) return null;

  if (config.provider === "resend") {
    const adapter: MailTransportAdapter = {
      providerName: "resend",
      async sendMail(
        payload: OutboundMailPayload
      ): Promise<MailTransportSendResult> {
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${config.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: payload.from,
            to: [payload.to],
            reply_to: payload.replyTo,
            subject: payload.subject,
            html: payload.html,
            text: payload.text,
          }),
        });

        if (!response.ok) {
          const err = new Error(
            `HTTP_PROVIDER_STATUS_${response.status}`
          ) as Error & { code?: string };
          err.code = response.status === 401 || response.status === 403
            ? "EAUTH"
            : "EPROVIDER";
          throw err;
        }

        const data = (await response.json()) as { id?: string };
        return { messageId: data.id || `resend-${Date.now()}` };
      },
    };
    return { config, adapter };
  }

  const transporter = getSmtpTransporter(config);
  const adapter: MailTransportAdapter = {
    providerName: "smtp",
    async sendMail(
      payload: OutboundMailPayload
    ): Promise<MailTransportSendResult> {
      const info = await transporter.sendMail({
        from: payload.from,
        to: payload.to,
        replyTo: payload.replyTo,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
      });

      return { messageId: info.messageId || `smtp-${Date.now()}` };
    },
  };

  return { config, adapter };
}

/**
 * Maps raw Nodemailer/provider errors to safe internal error codes without exposing secrets.
 */
export function classifyMailError(error: unknown): EmailDeliveryErrorCode {
  if (!error || typeof error !== "object") {
    return "SMTP_SEND_ERROR";
  }

  const err = error as {
    code?: string;
    responseCode?: number;
    message?: string;
  };

  const code = (err.code || "").toUpperCase();
  const responseCode = err.responseCode;

  if (
    code === "EAUTH" ||
    responseCode === 534 ||
    responseCode === 535 ||
    responseCode === 530
  ) {
    return "SMTP_AUTH_ERROR";
  }

  if (
    code === "ECONNECTION" ||
    code === "ESOCKET" ||
    code === "ETIMEDOUT" ||
    code === "ECONNREFUSED" ||
    code === "ENOTFOUND" ||
    code === "EDNS"
  ) {
    return "SMTP_CONNECTION_ERROR";
  }

  if (code === "EPROVIDER") {
    return "PROVIDER_ERROR";
  }

  return "SMTP_SEND_ERROR";
}
