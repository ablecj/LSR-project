// src/lib/email/emailTemplates.ts
import "server-only";
import { BROCHURE_CONTACT_INFO } from "@/data/services";
import type {
  EmailFormType,
  EmailLocale,
  NormalizedInquiry,
  RenderedEmailTemplate,
} from "@/types/email";

const BRAND = {
  primaryDeep: "#052C36",
  primary: "#0B5C70",
  secondary: "#10A5AC",
  surfaceMuted: "#F5F7F8",
  border: "#DDE4E7",
  ink: "#111827",
  slate: "#4B5563",
  white: "#FFFFFF",
  businessEmail: "gilby@lrs-global.com",
  officeAddress: BROCHURE_CONTACT_INFO.address,
  phone: BROCHURE_CONTACT_INFO.phone,
} as const;

const FONT_STACK =
  "'Noto Sans Malayalam', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

/**
 * Escapes HTML special characters to prevent HTML/script injection in email templates.
 */
export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/`/g, "&#96;");
}

/**
 * Escapes user text and preserves line breaks safely for HTML email rendering.
 */
export function formatMultilineHtml(raw: string): string {
  return escapeHtml(raw).replace(/\r?\n/g, "<br />");
}

/**
 * Strips CR/LF characters to prevent SMTP header injection in subjects or Reply-To fields.
 */
export function sanitizeHeaderValue(raw: string): string {
  return raw.replace(/[\r\n]+/g, " ").trim();
}

interface TemplateDictionary {
  languageName: string;
  formSources: Record<EmailFormType, string>;
  business: {
    eyebrow: string;
    heading: string;
    intro: string;
    subjectPrefix: string;
    detailsHeading: string;
    messageHeading: string;
    labels: {
      formSource: string;
      service: string;
      language: string;
      name: string;
      email: string;
      phone: string;
      nationality: string;
      subject: string;
      privacyConsent: string;
      submittedAt: string;
      referenceId: string;
    };
    consentConfirmed: string;
    notProvided: string;
    replyHint: string;
  };
  acknowledgement: {
    eyebrow: string;
    subject: string;
    greeting: (name: string) => string;
    thankYouParagraph: string;
    serviceReference: (serviceName: string) => string;
    reviewParagraph: string;
    summaryHeading: string;
    referenceLabel: string;
    serviceLabel: string;
    messageLabel: string;
    closingLine: string;
    signatureTeam: string;
    signatureOrg: string;
    officeLabel: string;
    footerNote: string;
  };
}

const TEMPLATE_COPY: Record<EmailLocale, TemplateDictionary> = {
  en: {
    languageName: "English (en)",
    formSources: {
      home: "Home Page Inquiry Form",
      contact: "Contact Page Form",
      service: "Service Page Inquiry Form",
    },
    business: {
      eyebrow: "NEW WEBSITE INQUIRY",
      heading: "Client Inquiry Received",
      intro:
        "A new client inquiry has been submitted through the LRS Global website. You may reply directly to this email to respond to the client.",
      subjectPrefix: "[LRS Global Inquiry]",
      detailsHeading: "Submission Details",
      messageHeading: "Client Message",
      labels: {
        formSource: "Form Source",
        service: "Service / Programme",
        language: "Submission Language",
        name: "Full Name",
        email: "Email Address",
        phone: "Phone Number",
        nationality: "Nationality",
        subject: "Subject",
        privacyConsent: "Privacy Consent",
        submittedAt: "Submitted At (UTC)",
        referenceId: "Reference ID",
      },
      consentConfirmed: "Confirmed",
      notProvided: "Not provided",
      replyHint:
        "Tip: Clicking Reply in your email client will address the client directly via the Reply-To header.",
    },
    acknowledgement: {
      eyebrow: "INQUIRY CONFIRMATION",
      subject: "Thank you for contacting LRS Global — Inquiry Received",
      greeting: (name) => `Dear ${name},`,
      thankYouParagraph:
        "Thank you for contacting LRS Global (LRS Legal & Relocation Services). We are pleased to confirm that we have received your inquiry.",
      serviceReference: (serviceName) =>
        `Your request regarding ${serviceName} has been logged with our Valletta advisory desk.`,
      reviewParagraph:
        "Our legal and relocation specialists will carefully review the details you shared and respond to you shortly with the next steps.",
      summaryHeading: "Your Inquiry Reference",
      referenceLabel: "Reference ID",
      serviceLabel: "Selected Service",
      messageLabel: "Your Submitted Message",
      closingLine: "Warm regards,",
      signatureTeam: "Client Advisory Desk",
      signatureOrg: "LRS Global — Legal & Relocation Services",
      officeLabel: "Valletta Advisory Chambers",
      footerNote:
        "This is an automated acknowledgement confirming receipt of your inquiry. If you have urgent updates, please reply directly to this email.",
    },
  },
  ml: {
    languageName: "മലയാളം (ml)",
    formSources: {
      home: "ഹോം പേജ് അന്വേഷണ ഫോം (Home)",
      contact: "ബന്ധപ്പെടാനുള്ള പേജ് ഫോം (Contact)",
      service: "സേവന പേജ് അന്വേഷണ ഫോം (Service)",
    },
    business: {
      eyebrow: "പുതിയ വെബ്സൈറ്റ് അന്വേഷണം",
      heading: "ക്ലയന്റ് അന്വേഷണം ലഭിച്ചു",
      intro:
        "LRS ഗ്ലോബൽ വെബ്സൈറ്റ് വഴി പുതിയൊരു അന്വേഷണം ലഭിച്ചിട്ടുണ്ട്. ഉപഭോക്താവിന് നേരിട്ട് മറുപടി നൽകാൻ ഈ ഇമെയിലിന് Reply ചെയ്യാവുന്നതാണ്.",
      subjectPrefix: "[LRS ഗ്ലോബൽ അന്വേഷണം]",
      detailsHeading: "അന്വേഷണ വിവരങ്ങൾ",
      messageHeading: "ഉപഭോക്താവിന്റെ സന്ദേശം",
      labels: {
        formSource: "ഫോം ഉറവിടം",
        service: "തിരഞ്ഞെടുത്ത സേവനം",
        language: "തിരഞ്ഞെടുത്ത ഭാഷ",
        name: "പൂർണ്ണ നാമം",
        email: "ഇമെയിൽ വിലാസം",
        phone: "ഫോൺ നമ്പർ",
        nationality: "പൗരത്വം",
        subject: "വിഷയം",
        privacyConsent: "സ്വകാര്യതാ സമ്മതം",
        submittedAt: "സമർപ്പിച്ച സമയം (UTC)",
        referenceId: "റഫറൻസ് നമ്പർ",
      },
      consentConfirmed: "സ്ഥിരീകരിച്ചു",
      notProvided: "നൽകിയിട്ടില്ല",
      replyHint:
        "കുറിപ്പ്: ഈ ഇമെയിലിൽ Reply ക്ലിക്ക് ചെയ്യുമ്പോൾ ഉപഭോക്താവിന്റെ ഇമെയിൽ വിലാസത്തിലേക്ക് നേരിട്ട് മറുപടി അയയ്ക്കാം.",
    },
    acknowledgement: {
      eyebrow: "അന്വേഷണ സ്ഥിരീകരണം",
      subject: "LRS ഗ്ലോബലിനെ ബന്ധപ്പെട്ടതിന് നന്ദി — നിങ്ങളുടെ അന്വേഷണം ലഭിച്ചു",
      greeting: (name) => `പ്രിയ ${name},`,
      thankYouParagraph:
        "LRS ഗ്ലോബലിനെ (LRS ലീഗൽ & റീലൊക്കേഷൻ സർവീസസ്) ബന്ധപ്പെട്ടതിന് ഹൃദയംഗമമായ നന്ദി. നിങ്ങളുടെ അന്വേഷണം ഞങ്ങൾക്ക് വിജയകരമായി ലഭിച്ചിട്ടുണ്ടെന്ന് സ്ഥിരീകരിക്കുന്നു.",
      serviceReference: (serviceName) =>
        `${serviceName} എന്ന സേവനവുമായി ബന്ധപ്പെട്ട നിങ്ങളുടെ ആവശ്യം ഞങ്ങളുടെ വലേറ്റ അഡ്വൈസറി ഡെസ്കിൽ രേഖപ്പെടുത്തിയിട്ടുണ്ട്.`,
      reviewParagraph:
        "ഞങ്ങളുടെ നിയമ-റീലൊക്കേഷൻ വിദഗ്ധ സംഘം നിങ്ങൾ നൽകിയ വിവരങ്ങൾ ശ്രദ്ധാപൂർവ്വം പരിശോധിച്ച്, തുടർനടപടികളുമായി ഉടൻ തന്നെ നിങ്ങളെ ബന്ധപ്പെടുന്നതാണ്.",
      summaryHeading: "നിങ്ങളുടെ അന്വേഷണ വിവരങ്ങൾ",
      referenceLabel: "റഫറൻസ് നമ്പർ",
      serviceLabel: "തിരഞ്ഞെടുത്ത സേവനം",
      messageLabel: "നിങ്ങൾ അയച്ച സന്ദേശം",
      closingLine: "ആശംസകളോടെ,",
      signatureTeam: "ക്ലയന്റ് അഡ്വൈസറി ഡെസ്ക്",
      signatureOrg: "LRS ഗ്ലോബൽ — ലീഗൽ & റീലൊക്കേഷൻ സർവീസസ്",
      officeLabel: "വലേറ്റ അഡ്വൈസറി ചേംബർ",
      footerNote:
        "നിങ്ങളുടെ അന്വേഷണം ലഭിച്ചതായി സ്ഥിരീകരിക്കുന്ന ഓട്ടോമേറ്റഡ് ഇമെയിൽ സന്ദേശമാണിത്. കൂടുതൽ വിവരങ്ങൾ ചേർക്കാനുണ്ടെങ്കിൽ ഈ ഇമെയിലിന് നേരിട്ട് മറുപടി നൽകാവുന്നതാണ്.",
    },
  },
};

function renderEmailShell(params: {
  locale: EmailLocale;
  eyebrow: string;
  title: string;
  bodyHtml: string;
  footerHtml: string;
}): string {
  const { locale, eyebrow, title, bodyHtml, footerHtml } = params;
  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:${BRAND.surfaceMuted};font-family:${FONT_STACK};color:${BRAND.ink};-webkit-font-smoothing:antialiased;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:${BRAND.surfaceMuted};padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="max-width:600px;width:100%;background-color:${BRAND.white};border:1px solid ${BRAND.border};">
          <tr>
            <td style="background-color:${BRAND.primaryDeep};padding:28px 32px;border-bottom:3px solid ${BRAND.secondary};">
              <div style="font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${BRAND.secondary};margin-bottom:8px;">
                ${escapeHtml(eyebrow)}
              </div>
              <div style="font-size:24px;font-weight:600;line-height:1.3;color:${BRAND.white};">
                ${escapeHtml(title)}
              </div>
              <div style="font-size:12px;color:#CBE3E8;margin-top:6px;">
                LRS Global &bull; Legal &amp; Relocation Services
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;font-size:15px;line-height:1.65;color:${BRAND.ink};">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:${BRAND.surfaceMuted};padding:22px 32px;border-top:1px solid ${BRAND.border};font-size:12px;line-height:1.6;color:${BRAND.slate};">
              ${footerHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function renderMetadataRow(label: string, valueHtml: string): string {
  return `<tr>
    <td style="padding:10px 14px;border-bottom:1px solid ${BRAND.border};width:36%;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:${BRAND.primary};vertical-align:top;background-color:${BRAND.surfaceMuted};">
      ${escapeHtml(label)}
    </td>
    <td style="padding:10px 14px;border-bottom:1px solid ${BRAND.border};font-size:14px;color:${BRAND.ink};vertical-align:top;word-break:break-word;">
      ${valueHtml}
    </td>
  </tr>`;
}

/**
 * Transaction 1: Builds the Business Notification email sent to info@lrs-global.com.
 */
export function buildBusinessNotificationEmail(
  inquiry: NormalizedInquiry
): RenderedEmailTemplate {
  const dict = TEMPLATE_COPY[inquiry.locale];
  const sourceLabel = dict.formSources[inquiry.formType];
  const subjectDetail =
    inquiry.subject ||
    inquiry.serviceName ||
    sourceLabel;

  const subject = sanitizeHeaderValue(
    `${dict.business.subjectPrefix} ${subjectDetail} — ${inquiry.senderName}`
  );

  const rows: Array<{ label: string; valueText: string; valueHtml: string }> = [
    {
      label: dict.business.labels.referenceId,
      valueText: inquiry.requestId,
      valueHtml: `<strong>${escapeHtml(inquiry.requestId)}</strong>`,
    },
    {
      label: dict.business.labels.formSource,
      valueText: sourceLabel,
      valueHtml: escapeHtml(sourceLabel),
    },
    {
      label: dict.business.labels.language,
      valueText: dict.languageName,
      valueHtml: escapeHtml(dict.languageName),
    },
    {
      label: dict.business.labels.name,
      valueText: inquiry.senderName,
      valueHtml: escapeHtml(inquiry.senderName),
    },
    {
      label: dict.business.labels.email,
      valueText: inquiry.senderEmail,
      valueHtml: `<a href="mailto:${encodeURIComponent(
        inquiry.senderEmail
      )}" style="color:${BRAND.primary};text-decoration:underline;">${escapeHtml(
        inquiry.senderEmail
      )}</a>`,
    },
  ];

  if (inquiry.phone) {
    rows.push({
      label: dict.business.labels.phone,
      valueText: inquiry.phone,
      valueHtml: escapeHtml(inquiry.phone),
    });
  }

  if (inquiry.nationality) {
    rows.push({
      label: dict.business.labels.nationality,
      valueText: inquiry.nationality,
      valueHtml: escapeHtml(inquiry.nationality),
    });
  }

  if (inquiry.serviceName) {
    rows.push({
      label: dict.business.labels.service,
      valueText: inquiry.serviceName,
      valueHtml: `<strong>${escapeHtml(inquiry.serviceName)}</strong>`,
    });
  }

  if (inquiry.subject) {
    rows.push({
      label: dict.business.labels.subject,
      valueText: inquiry.subject,
      valueHtml: escapeHtml(inquiry.subject),
    });
  }

  if (typeof inquiry.privacyConsent === "boolean") {
    const consentValue = inquiry.privacyConsent
      ? dict.business.consentConfirmed
      : dict.business.notProvided;
    rows.push({
      label: dict.business.labels.privacyConsent,
      valueText: consentValue,
      valueHtml: escapeHtml(consentValue),
    });
  }

  rows.push({
    label: dict.business.labels.submittedAt,
    valueText: inquiry.submittedAt,
    valueHtml: escapeHtml(inquiry.submittedAt),
  });

  const bodyHtml = `
    <p style="margin:0 0 22px 0;color:${BRAND.slate};">${escapeHtml(
      dict.business.intro
    )}</p>
    <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:${BRAND.primary};margin-bottom:10px;">
      ${escapeHtml(dict.business.detailsHeading)}
    </div>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border:1px solid ${BRAND.border};border-collapse:collapse;margin-bottom:24px;">
      ${rows.map((r) => renderMetadataRow(r.label, r.valueHtml)).join("")}
    </table>
    <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:${BRAND.primary};margin-bottom:10px;">
      ${escapeHtml(dict.business.messageHeading)}
    </div>
    <div style="background-color:${BRAND.surfaceMuted};border-left:4px solid ${BRAND.secondary};padding:16px 18px;font-size:14px;line-height:1.7;color:${BRAND.ink};word-break:break-word;">
      ${formatMultilineHtml(inquiry.message)}
    </div>
  `;

  const footerHtml = `
    <p style="margin:0 0 6px 0;">${escapeHtml(dict.business.replyHint)}</p>
    <p style="margin:0;">${escapeHtml(BRAND.officeAddress)} &bull; ${escapeHtml(
      BRAND.phone
    )}</p>
  `;

  const html = renderEmailShell({
    locale: inquiry.locale,
    eyebrow: dict.business.eyebrow,
    title: dict.business.heading,
    bodyHtml,
    footerHtml,
  });

  const textLines = [
    `${dict.business.heading} (${dict.languageName})`,
    "=".repeat(56),
    dict.business.intro,
    "",
    ...rows.map((r) => `${r.label}: ${r.valueText}`),
    "",
    `${dict.business.messageHeading}:`,
    "-".repeat(56),
    inquiry.message,
    "",
    dict.business.replyHint,
  ];

  return {
    subject,
    html,
    text: textLines.join("\n"),
  };
}

/**
 * Transaction 2: Builds the Customer Acknowledgement email in the visitor's selected language.
 */
export function buildCustomerAcknowledgementEmail(
  inquiry: NormalizedInquiry
): RenderedEmailTemplate {
  const dict = TEMPLATE_COPY[inquiry.locale];
  const ack = dict.acknowledgement;
  const subject = sanitizeHeaderValue(
    inquiry.serviceName
      ? `${ack.subject} (${inquiry.serviceName})`
      : ack.subject
  );

  const serviceParagraphHtml = inquiry.serviceName
    ? `<p style="margin:0 0 16px 0;color:${BRAND.ink};">${escapeHtml(
        ack.serviceReference(inquiry.serviceName)
      )}</p>`
    : "";

  const serviceRowHtml = inquiry.serviceName
    ? renderMetadataRow(
        ack.serviceLabel,
        `<strong>${escapeHtml(inquiry.serviceName)}</strong>`
      )
    : "";

  const bodyHtml = `
    <p style="margin:0 0 16px 0;font-size:16px;font-weight:600;color:${BRAND.ink};">
      ${escapeHtml(ack.greeting(inquiry.senderName))}
    </p>
    <p style="margin:0 0 16px 0;color:${BRAND.ink};">
      ${escapeHtml(ack.thankYouParagraph)}
    </p>
    ${serviceParagraphHtml}
    <p style="margin:0 0 24px 0;color:${BRAND.slate};">
      ${escapeHtml(ack.reviewParagraph)}
    </p>
    <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:${BRAND.primary};margin-bottom:10px;">
      ${escapeHtml(ack.summaryHeading)}
    </div>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border:1px solid ${BRAND.border};border-collapse:collapse;margin-bottom:20px;">
      ${renderMetadataRow(
        ack.referenceLabel,
        `<strong>${escapeHtml(inquiry.requestId)}</strong>`
      )}
      ${serviceRowHtml}
    </table>
    <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:${BRAND.primary};margin-bottom:8px;">
      ${escapeHtml(ack.messageLabel)}
    </div>
    <div style="background-color:${BRAND.surfaceMuted};border-left:4px solid ${BRAND.secondary};padding:14px 16px;font-size:14px;line-height:1.65;color:${BRAND.slate};margin-bottom:24px;word-break:break-word;">
      ${formatMultilineHtml(inquiry.message)}
    </div>
    <p style="margin:0 0 4px 0;color:${BRAND.ink};">${escapeHtml(
      ack.closingLine
    )}</p>
    <p style="margin:0;font-weight:700;color:${BRAND.primaryDeep};">${escapeHtml(
      ack.signatureTeam
    )}</p>
    <p style="margin:2px 0 0 0;font-size:13px;color:${BRAND.slate};">${escapeHtml(
      ack.signatureOrg
    )}</p>
  `;

  const footerHtml = `
    <p style="margin:0 0 8px 0;font-weight:600;color:${BRAND.primaryDeep};">${escapeHtml(
      ack.officeLabel
    )}</p>
    <p style="margin:0 0 8px 0;">
      ${escapeHtml(BRAND.officeAddress)}<br />
      ${escapeHtml(BRAND.businessEmail)} &bull; ${escapeHtml(BRAND.phone)}
    </p>
    <p style="margin:0;font-size:11px;color:${BRAND.slate};">${escapeHtml(
      ack.footerNote
    )}</p>
  `;

  const html = renderEmailShell({
    locale: inquiry.locale,
    eyebrow: ack.eyebrow,
    title: ack.subject,
    bodyHtml,
    footerHtml,
  });

  const textLines = [
    ack.greeting(inquiry.senderName),
    "",
    ack.thankYouParagraph,
    ...(inquiry.serviceName ? ["", ack.serviceReference(inquiry.serviceName)] : []),
    "",
    ack.reviewParagraph,
    "",
    `${ack.referenceLabel}: ${inquiry.requestId}`,
    ...(inquiry.serviceName ? [`${ack.serviceLabel}: ${inquiry.serviceName}`] : []),
    "",
    `${ack.messageLabel}:`,
    inquiry.message,
    "",
    ack.closingLine,
    ack.signatureTeam,
    ack.signatureOrg,
    `${BRAND.officeAddress} | ${BRAND.businessEmail} | ${BRAND.phone}`,
    "",
    ack.footerNote,
  ];

  return {
    subject,
    html,
    text: textLines.join("\n"),
  };
}
