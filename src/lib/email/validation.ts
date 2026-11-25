// src/lib/email/validation.ts
import { z } from "zod";
import {
  CONTACT_SERVICE_KEYS,
  isValidInternationalPhone,
} from "@/lib/contactSubmission";
import { TRANSLATIONS, type ContactServiceKey } from "@/data/translations";
import type {
  ContactApiRequest,
  EmailLocale,
  NormalizedInquiry,
} from "@/types/email";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const localeSchema = z.enum(["en", "ml"]);

const serviceKeySchema = z.enum(
  CONTACT_SERVICE_KEYS as [ContactServiceKey, ...ContactServiceKey[]]
);

const emailSchema = z
  .string()
  .trim()
  .min(5, "Email address is required.")
  .max(254, "Email address is too long.")
  .refine((val) => EMAIL_REGEX.test(val), "Invalid email address format.");

const optionalPhoneSchema = z
  .string()
  .trim()
  .max(30, "Phone number is too long.")
  .refine(
    (val) => val.length === 0 || isValidInternationalPhone(val),
    "Invalid international phone number."
  )
  .optional()
  .transform((val) => (val && val.length > 0 ? val : undefined));

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined));

const baseFields = {
  locale: localeSchema,
  websiteUrl: z.string().max(200).optional(),
  turnstileToken: z.string().max(4096).optional(),
};

const homeDataSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(160),
  email: emailSchema,
  phone: optionalPhoneSchema,
  service: optionalText(200),
  message: z
    .string()
    .trim()
    .min(5, "Message must be at least 5 characters.")
    .max(5000, "Message exceeds maximum length."),
});

const contactDataSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(160),
  email: emailSchema,
  phone: optionalPhoneSchema,
  service: z
    .union([serviceKeySchema, z.literal("")])
    .optional()
    .transform((val) => (val ? val : undefined)),
  subject: z
    .string()
    .trim()
    .min(3, "Subject must be at least 3 characters.")
    .max(200),
  message: z
    .string()
    .trim()
    .min(15, "Message must be at least 15 characters.")
    .max(5000, "Message exceeds maximum length."),
  privacyConsent: z.literal(true, {
    errorMap: () => ({ message: "Privacy consent is required." }),
  }),
});

const serviceDataSchema = z
  .object({
    name: optionalText(160),
    fullName: optionalText(160),
    email: emailSchema,
    phone: optionalPhoneSchema,
    nationality: optionalText(120),
    serviceKey: z
      .union([serviceKeySchema, z.literal("")])
      .optional()
      .transform((val) => (val ? val : undefined)),
    serviceSlug: optionalText(120),
    serviceName: z
      .string()
      .trim()
      .min(2, "Service name is required.")
      .max(200),
    subject: optionalText(200),
    message: z
      .string()
      .trim()
      .min(10, "Message must be at least 10 characters.")
      .max(5000, "Message exceeds maximum length."),
    privacyConsent: z.boolean().optional(),
  })
  .superRefine((val, ctx) => {
    const resolvedName = val.fullName || val.name || "";
    if (resolvedName.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["fullName"],
        message: "Name must be at least 2 characters.",
      });
    }
  });

export const contactApiRequestSchema = z.discriminatedUnion("formType", [
  z.object({
    ...baseFields,
    formType: z.literal("home"),
    data: homeDataSchema,
  }),
  z.object({
    ...baseFields,
    formType: z.literal("contact"),
    data: contactDataSchema,
  }),
  z.object({
    ...baseFields,
    formType: z.literal("service"),
    data: serviceDataSchema,
  }),
]);

export type ValidatedContactApiRequest = z.infer<typeof contactApiRequestSchema>;

function resolveServiceDisplayName(
  serviceKey: ContactServiceKey | undefined,
  locale: EmailLocale
): string | undefined {
  if (!serviceKey) return undefined;
  return (
    TRANSLATIONS[locale].contactPage.formSection.fields.serviceOptions[serviceKey] ||
    TRANSLATIONS.en.contactPage.formSection.fields.serviceOptions[serviceKey]
  );
}

/**
 * Generates a short, non-PII correlation ID for server logs and email reference footers.
 */
export function generateRequestId(): string {
  const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();
  const timePart = Date.now().toString(36).slice(-4).toUpperCase();
  return `LRS-${timePart}-${randomPart}`;
}

export function normalizeValidatedInquiry(
  parsed: ValidatedContactApiRequest,
  requestId: string = generateRequestId()
): NormalizedInquiry {
  const submittedAt = new Date().toISOString();

  if (parsed.formType === "home") {
    return {
      requestId,
      submittedAt,
      formType: "home",
      locale: parsed.locale,
      senderName: parsed.data.name,
      senderEmail: parsed.data.email,
      phone: parsed.data.phone,
      serviceName: parsed.data.service,
      message: parsed.data.message,
    };
  }

  if (parsed.formType === "contact") {
    const serviceKey = parsed.data.service;
    return {
      requestId,
      submittedAt,
      formType: "contact",
      locale: parsed.locale,
      senderName: parsed.data.fullName,
      senderEmail: parsed.data.email,
      phone: parsed.data.phone,
      serviceKey,
      serviceName: resolveServiceDisplayName(serviceKey, parsed.locale),
      subject: parsed.data.subject,
      message: parsed.data.message,
      privacyConsent: parsed.data.privacyConsent,
    };
  }

  // Service-specific inquiry
  const serviceKey = parsed.data.serviceKey;
  return {
    requestId,
    submittedAt,
    formType: "service",
    locale: parsed.locale,
    senderName: parsed.data.fullName || parsed.data.name || "",
    senderEmail: parsed.data.email,
    phone: parsed.data.phone,
    nationality: parsed.data.nationality,
    serviceKey,
    serviceSlug: parsed.data.serviceSlug,
    serviceName:
      parsed.data.serviceName ||
      resolveServiceDisplayName(serviceKey, parsed.locale),
    subject: parsed.data.subject,
    message: parsed.data.message,
    privacyConsent: parsed.data.privacyConsent,
  };
}

export function extractFieldErrors(
  error: z.ZodError<ContactApiRequest>
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key =
      issue.path[0] === "data" && issue.path.length > 1
        ? String(issue.path[1])
        : issue.path.join(".") || "form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}
