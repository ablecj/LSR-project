// src/lib/contactSubmission.ts
import { ContactPageTranslations, ContactServiceKey } from "@/data/translations";
import { Locale } from "@/data/siteContent";
import type {
  ContactApiRequest,
  ContactApiResponseCode,
  ServiceInquiryData,
} from "@/types/email";

export const CONTACT_SERVICE_KEYS: ContactServiceKey[] = [
  "citizenship-by-merit",
  "mprp",
  "digital-nomad-visa",
  "startup-residence",
  "grp",
  "trp",
  "real-estate",
  "education",
  "general-inquiry",
];

/**
 * Maps individual service detail page slugs (src/data/services.ts)
 * to the Contact page's stable ContactServiceKey values.
 */
export const SERVICE_SLUG_TO_CONTACT_KEY: Record<string, ContactServiceKey> = {
  "citizenship-by-merit": "citizenship-by-merit",
  "malta-permanent-residence": "mprp",
  "malta-digital-nomad-visa": "digital-nomad-visa",
  "malta-startup-residence": "startup-residence",
  "global-residence-programme": "grp",
  "the-residence-programme": "trp",
  "real-estate": "real-estate",
  education: "education",
};

/**
 * Builds a deep link from a Service Detail page to the centralized inquiry form
 * with service attribution query parameters preserved.
 */
export function buildServiceInquiryHref(
  serviceSlug: string,
  officialName: string
): string {
  const mappedKey = SERVICE_SLUG_TO_CONTACT_KEY[serviceSlug];
  const params = new URLSearchParams();
  if (mappedKey) {
    params.set("service", mappedKey);
  }
  params.set("source", "service");
  params.set("serviceSlug", serviceSlug);
  params.set("serviceName", officialName);
  return `/contact?${params.toString()}#contact-form`;
}

export interface HomeFormValues {
  name: string;
  email: string;
  phone?: string;
  service: string;
  message: string;
  /** Honeypot field that should remain empty for human users */
  websiteUrl?: string;
  /** Optional Cloudflare Turnstile token */
  turnstileToken?: string;
}

export interface ContactFormValues {
  fullName: string;
  email: string;
  phone: string;
  service: ContactServiceKey | "";
  subject: string;
  message: string;
  privacyConsent: boolean;
  /** Honeypot field that should remain empty for human users */
  websiteUrl?: string;
  /** Optional Cloudflare Turnstile token */
  turnstileToken?: string;
}

export type ContactFormErrors = Partial<
  Record<keyof Omit<ContactFormValues, "websiteUrl" | "turnstileToken">, string>
>;

export type ContactSubmissionStatusCode = ContactApiResponseCode;

export interface ContactSubmissionResult {
  ok: boolean;
  code: ContactSubmissionStatusCode;
  acknowledgementSent?: boolean;
  fieldErrors?: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Validates optional international phone numbers without rejecting country codes,
 * spaces, hyphens, or parentheses. Requires 7 to 20 digits when provided.
 */
export function isValidInternationalPhone(rawPhone: string): boolean {
  const trimmed = rawPhone.trim();
  if (!trimmed) return true;
  if (!/^[+\d\s().-]+$/.test(trimmed)) return false;
  const digitsOnly = trimmed.replace(/\D/g, "");
  return digitsOnly.length >= 7 && digitsOnly.length <= 20;
}

export function validateContactForm(
  values: ContactFormValues,
  messages: ContactPageTranslations["formSection"]["validation"]
): ContactFormErrors {
  const errors: ContactFormErrors = {};

  const fullName = values.fullName.trim();
  if (!fullName) {
    errors.fullName = messages.fullNameRequired;
  } else if (fullName.length < 2) {
    errors.fullName = messages.fullNameMinLength;
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = messages.emailRequired;
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = messages.emailInvalid;
  }

  const phone = values.phone.trim();
  if (phone && !isValidInternationalPhone(phone)) {
    errors.phone = messages.phoneInvalid;
  }

  const subject = values.subject.trim();
  if (!subject) {
    errors.subject = messages.subjectRequired;
  } else if (subject.length < 3) {
    errors.subject = messages.subjectMinLength;
  }

  const message = values.message.trim();
  if (!message) {
    errors.message = messages.messageRequired;
  } else if (message.length < 15) {
    errors.message = messages.messageMinLength;
  }

  if (!values.privacyConsent) {
    errors.privacyConsent = messages.privacyConsentRequired;
  }

  return errors;
}

/**
 * Centralized typed fetch helper shared by all forms (Home, Contact, Service).
 */
export async function submitInquiryRequest(
  payload: ContactApiRequest
): Promise<ContactSubmissionResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    let data: {
      ok?: boolean;
      code?: ContactSubmissionStatusCode;
      acknowledgementSent?: boolean;
      fieldErrors?: Record<string, string>;
    } = {};

    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (response.ok && data.ok === true && data.code === "SUCCESS") {
      return {
        ok: true,
        code: "SUCCESS",
        acknowledgementSent: data.acknowledgementSent,
      };
    }

    if (response.status === 503 || data.code === "CONFIGURATION_REQUIRED") {
      return { ok: false, code: "CONFIGURATION_REQUIRED" };
    }

    if (response.status === 429 || data.code === "RATE_LIMITED") {
      return { ok: false, code: "RATE_LIMITED" };
    }

    if (response.status === 403 || data.code === "FORBIDDEN_ORIGIN") {
      return { ok: false, code: "FORBIDDEN_ORIGIN" };
    }

    if (data.code === "TURNSTILE_FAILED") {
      return { ok: false, code: "TURNSTILE_FAILED" };
    }

    if (
      response.status === 400 ||
      response.status === 413 ||
      data.code === "VALIDATION_ERROR"
    ) {
      return {
        ok: false,
        code: "VALIDATION_ERROR",
        fieldErrors: data.fieldErrors,
      };
    }

    return { ok: false, code: "SERVER_ERROR" };
  } catch {
    clearTimeout(timeoutId);
    return { ok: false, code: "NETWORK_ERROR" };
  }
}

export async function submitHomeInquiry(
  values: HomeFormValues,
  locale: Locale
): Promise<ContactSubmissionResult> {
  return submitInquiryRequest({
    formType: "home",
    locale,
    websiteUrl: values.websiteUrl || "",
    turnstileToken: values.turnstileToken,
    data: {
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone?.trim() || undefined,
      service: values.service.trim() || undefined,
      message: values.message.trim(),
    },
  });
}

export async function submitContactInquiry(
  values: ContactFormValues,
  locale: Locale,
  context?: {
    sourceFormType?: "contact" | "service";
    serviceName?: string;
    serviceSlug?: string;
  }
): Promise<ContactSubmissionResult> {
  if (context?.sourceFormType === "service" && context.serviceName) {
    return submitInquiryRequest({
      formType: "service",
      locale,
      websiteUrl: values.websiteUrl || "",
      turnstileToken: values.turnstileToken,
      data: {
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim() || undefined,
        serviceKey: values.service || undefined,
        serviceSlug: context.serviceSlug,
        serviceName: context.serviceName,
        subject: values.subject.trim(),
        message: values.message.trim(),
        privacyConsent: values.privacyConsent,
      },
    });
  }

  return submitInquiryRequest({
    formType: "contact",
    locale,
    websiteUrl: values.websiteUrl || "",
    turnstileToken: values.turnstileToken,
    data: {
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim() || undefined,
      service: values.service || "",
      subject: values.subject.trim(),
      message: values.message.trim(),
      privacyConsent: values.privacyConsent,
    },
  });
}

export async function submitServiceInquiry(
  values: ServiceInquiryData & {
    websiteUrl?: string;
    turnstileToken?: string;
  },
  locale: Locale
): Promise<ContactSubmissionResult> {
  return submitInquiryRequest({
    formType: "service",
    locale,
    websiteUrl: values.websiteUrl || "",
    turnstileToken: values.turnstileToken,
    data: {
      name: values.name?.trim(),
      fullName: values.fullName?.trim(),
      email: values.email.trim(),
      phone: values.phone?.trim() || undefined,
      nationality: values.nationality?.trim() || undefined,
      serviceKey: values.serviceKey || undefined,
      serviceSlug: values.serviceSlug?.trim() || undefined,
      serviceName: values.serviceName.trim(),
      subject: values.subject?.trim() || undefined,
      message: values.message.trim(),
      privacyConsent: values.privacyConsent,
    },
  });
}

export function buildDirectMailtoHref(
  values: ContactFormValues,
  recipientEmail: string,
  serviceLabel?: string
): string {
  const subjectLine =
    values.subject.trim() || "Client Inquiry — LRS Legal & Relocation Services";
  const bodyLines = [
    `Full Name: ${values.fullName.trim()}`,
    `Email: ${values.email.trim()}`,
    values.phone.trim() ? `Phone: ${values.phone.trim()}` : null,
    serviceLabel ? `Service of Interest: ${serviceLabel}` : null,
    "",
    "Inquiry Details:",
    values.message.trim(),
  ].filter((line): line is string => line !== null);

  return `mailto:${recipientEmail}?subject=${encodeURIComponent(
    subjectLine
  )}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
}