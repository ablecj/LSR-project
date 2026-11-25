// src/types/email.ts
import type { Locale } from "@/data/siteContent";
import type { ContactServiceKey } from "@/data/translations";

export type EmailLocale = Locale;

export type EmailFormType = "home" | "contact" | "service";

export interface HomeInquiryData {
  name: string;
  email: string;
  phone?: string;
  service?: string;
  message: string;
}

export interface ContactInquiryData {
  fullName: string;
  email: string;
  phone?: string;
  service?: ContactServiceKey | "";
  subject: string;
  message: string;
  privacyConsent: boolean;
}

export interface ServiceInquiryData {
  name?: string;
  fullName?: string;
  email: string;
  phone?: string;
  nationality?: string;
  serviceKey?: ContactServiceKey | "";
  serviceSlug?: string;
  serviceName: string;
  subject?: string;
  message: string;
  privacyConsent?: boolean;
}

export interface BaseContactApiRequest {
  locale: EmailLocale;
  /** Hidden honeypot field — must remain empty for legitimate submissions */
  websiteUrl?: string;
  /** Optional Cloudflare Turnstile response token when Turnstile is enabled */
  turnstileToken?: string;
}

export interface HomeContactApiRequest extends BaseContactApiRequest {
  formType: "home";
  data: HomeInquiryData;
}

export interface ContactPageApiRequest extends BaseContactApiRequest {
  formType: "contact";
  data: ContactInquiryData;
}

export interface ServicePageApiRequest extends BaseContactApiRequest {
  formType: "service";
  data: ServiceInquiryData;
}

export type ContactApiRequest =
  | HomeContactApiRequest
  | ContactPageApiRequest
  | ServicePageApiRequest;

export interface NormalizedInquiry {
  requestId: string;
  submittedAt: string;
  formType: EmailFormType;
  locale: EmailLocale;
  senderName: string;
  senderEmail: string;
  phone?: string;
  nationality?: string;
  serviceKey?: ContactServiceKey;
  serviceSlug?: string;
  serviceName?: string;
  subject?: string;
  message: string;
  privacyConsent?: boolean;
}

export interface RenderedEmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export type EmailDeliveryErrorCode =
  | "SMTP_CONFIG_MISSING"
  | "SMTP_AUTH_ERROR"
  | "SMTP_CONNECTION_ERROR"
  | "SMTP_SEND_ERROR"
  | "PROVIDER_ERROR";

export type EmailTransactionResult =
  | {
      ok: true;
      businessMessageId: string;
      acknowledgementSent: boolean;
      acknowledgementMessageId?: string;
      acknowledgementErrorCode?: EmailDeliveryErrorCode;
    }
  | {
      ok: false;
      code: EmailDeliveryErrorCode;
    };

export type ContactApiResponseCode =
  | "SUCCESS"
  | "CONFIGURATION_REQUIRED"
  | "VALIDATION_ERROR"
  | "RATE_LIMITED"
  | "FORBIDDEN_ORIGIN"
  | "TURNSTILE_FAILED"
  | "SERVER_ERROR"
  | "NETWORK_ERROR";

export interface ContactApiResponse {
  ok: boolean;
  code: ContactApiResponseCode;
  acknowledgementSent?: boolean;
  fieldErrors?: Record<string, string>;
}

export interface OutboundMailPayload {
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
}

export interface MailTransportSendResult {
  messageId: string;
}

/**
 * Modular transport adapter contract.
 * Allows swapping Nodemailer SMTP for an HTTP transactional email API
 * (e.g., Resend, Gmail REST API, Postmark) without modifying templates,
 * business logic, or frontend forms.
 */
export interface MailTransportAdapter {
  readonly providerName: "smtp" | "resend";
  sendMail(payload: OutboundMailPayload): Promise<MailTransportSendResult>;
}
