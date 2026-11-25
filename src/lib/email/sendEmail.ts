// src/lib/email/sendEmail.ts
import "server-only";
import {
  buildBusinessNotificationEmail,
  buildCustomerAcknowledgementEmail,
  sanitizeHeaderValue,
} from "@/lib/email/emailTemplates";
import {
  classifyMailError,
  formatSenderHeader,
  getMailTransportAdapter,
} from "@/lib/email/transporter";
import type {
  EmailTransactionResult,
  NormalizedInquiry,
} from "@/types/email";

/**
 * Executes the centralized two-step email workflow:
 * 1. Business notification to MAIL_TO (info@lrs-global.com) with Reply-To set to the customer.
 * 2. Customer acknowledgement in the visitor's selected language (only if Step 1 succeeds).
 *
 * If Step 1 succeeds and Step 2 fails, the failure is logged separately and the inquiry
 * still resolves as ok: true so the visitor is not falsely told their submission failed.
 */
export async function sendInquiryEmails(
  inquiry: NormalizedInquiry
): Promise<EmailTransactionResult> {
  const transportBundle = getMailTransportAdapter();
  if (!transportBundle) {
    console.error("[EMAIL_CONFIG_MISSING]", {
      requestId: inquiry.requestId,
      formType: inquiry.formType,
      locale: inquiry.locale,
    });
    return { ok: false, code: "SMTP_CONFIG_MISSING" };
  }

  const { config, adapter } = transportBundle;
  const fromHeader = formatSenderHeader(config.fromName, config.fromEmail);
  const safeCustomerEmail = sanitizeHeaderValue(inquiry.senderEmail);
  const safeBusinessEmail = sanitizeHeaderValue(config.toEmail);

  // Transaction 1: Business Notification (must succeed before acknowledgement)
  const businessTemplate = buildBusinessNotificationEmail(inquiry);
  let businessMessageId: string;

  try {
    const businessResult = await adapter.sendMail({
      from: fromHeader,
      to: safeBusinessEmail,
      replyTo: safeCustomerEmail,
      subject: businessTemplate.subject,
      html: businessTemplate.html,
      text: businessTemplate.text,
    });

    businessMessageId = businessResult.messageId;
    console.info("[EMAIL_BUSINESS_SENT]", {
      requestId: inquiry.requestId,
      provider: adapter.providerName,
      formType: inquiry.formType,
      locale: inquiry.locale,
      messageId: businessMessageId,
    });
 } catch (error) {
    const errorCode = classifyMailError(error);
    const err = error as {
      code?: string;
      responseCode?: number;
      command?: string;
      message?: string;
    };
    console.error("[EMAIL_BUSINESS_FAILED]", {
      requestId: inquiry.requestId,
      provider: adapter.providerName,
      formType: inquiry.formType,
      locale: inquiry.locale,
      errorCode,
      smtpCode: err?.code,
      smtpResponseCode: err?.responseCode,
      smtpCommand: err?.command,
      smtpMessage: err?.message,
    });
    return { ok: false, code: errorCode };
  }

  // Transaction 2: Customer Acknowledgement (best-effort after Transaction 1 succeeds)
  const ackTemplate = buildCustomerAcknowledgementEmail(inquiry);

  try {
    const ackResult = await adapter.sendMail({
      from: fromHeader,
      to: safeCustomerEmail,
      replyTo: safeBusinessEmail,
      subject: ackTemplate.subject,
      html: ackTemplate.html,
      text: ackTemplate.text,
    });

    console.info("[EMAIL_ACK_SENT]", {
      requestId: inquiry.requestId,
      provider: adapter.providerName,
      formType: inquiry.formType,
      locale: inquiry.locale,
      messageId: ackResult.messageId,
    });

    return {
      ok: true,
      businessMessageId,
      acknowledgementSent: true,
      acknowledgementMessageId: ackResult.messageId,
    };
  } catch (error) {
    const acknowledgementErrorCode = classifyMailError(error);
    console.error("[EMAIL_ACK_FAILED]", {
      requestId: inquiry.requestId,
      provider: adapter.providerName,
      formType: inquiry.formType,
      locale: inquiry.locale,
      businessMessageId,
      acknowledgementErrorCode,
    });

    return {
      ok: true,
      businessMessageId,
      acknowledgementSent: false,
      acknowledgementErrorCode,
    };
  }
}
