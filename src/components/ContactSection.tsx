"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  MapPin,
  Mail,
  Phone,
  Clock,
  Send,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { createSectionReveal } from "@/lib/animations";
import {
  submitHomeInquiry,
  type ContactSubmissionStatusCode,
} from "@/lib/contactSubmission";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type ContactFormStatus = ContactSubmissionStatusCode | "SUCCESS";

export function ContactSection() {
  const { locale, t } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const statusBannerRef = useRef<HTMLDivElement | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState(t.contact.serviceOptions[0] || "");
  const [message, setMessage] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionStatus, setSubmissionStatus] =
    useState<ContactFormStatus | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const formStates = t.contactPage.formSection.states;
  const formValidation = t.contactPage.formSection.validation;
  const formActions = t.contactPage.formSection.actions;

  useEffect(() => {
    createSectionReveal(sectionRef.current);
  }, []);

  // Keep default selected service synchronized with the active language options
  useEffect(() => {
    setService((prev) => {
      if (t.contact.serviceOptions.includes(prev)) return prev;
      return t.contact.serviceOptions[0] || "";
    });
  }, [locale, t.contact.serviceOptions]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setValidationError(formValidation.fullNameMinLength);
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setValidationError(formValidation.emailInvalid);
      return;
    }

    if (trimmedMessage.length < 5) {
      setValidationError(formValidation.messageRequired);
      return;
    }

    setValidationError(null);
    setSubmissionStatus(null);
    setIsSubmitting(true);

    const result = await submitHomeInquiry(
      {
        name: trimmedName,
        email: trimmedEmail,
        service,
        message: trimmedMessage,
        websiteUrl,
      },
      locale
    );

    setIsSubmitting(false);
    // The result's `ok` flag is the authoritative success discriminator.
    setSubmissionStatus(result.ok ? "SUCCESS" : result.code);

    // Reset form only after confirmed business notification success
    if (result.ok) {
      setName("");
      setEmail("");
      setService(t.contact.serviceOptions[0] || "");
      setMessage("");
      setWebsiteUrl("");
    }

    setTimeout(() => {
      statusBannerRef.current?.focus();
    }, 50);
  };

  const handleSendAnother = () => {
    setSubmissionStatus(null);
    setValidationError(null);
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="py-24 lg:py-32 bg-white"
    >
      <div className="max-w-editorial mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Column: Advisory Coordinates */}
          <div className="lg:col-span-5">
            <div
              data-animate="fade-up"
              className="inline-flex items-center gap-3 mb-4"
            >
              <span className="w-8 h-[2px] bg-brand-secondary" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-primary">
                {t.contact.sectionLabel}
              </span>
            </div>

            <h2
              data-animate="fade-up"
              className="font-display text-[clamp(2rem,3.4vw,3rem)] text-brand-ink leading-[1.15] tracking-tight mb-4"
            >
              {t.contact.headline}
            </h2>

            <p
              data-animate="fade-up"
              className="text-sm sm:text-base text-brand-slate leading-relaxed mb-8"
            >
              {t.contact.description}
            </p>

            <div
              data-animate="fade-up"
              className="inline-block bg-brand-secondary-light text-brand-primary text-[11px] font-semibold uppercase tracking-widest px-3 py-1.5 mb-6 border border-brand-secondary/30"
            >
              {t.contact.placeholderContactNotice}
            </div>

            <div className="space-y-6 border-t border-brand-border pt-6">
              <div data-animate="fade-up" className="flex items-start gap-4">
                <div className="w-9 h-9 bg-brand-surface-muted border border-brand-border flex items-center justify-center text-brand-primary shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-ink">
                    {t.contact.officeLabel}
                  </p>
                  <p className="text-sm text-brand-slate mt-1">
                    {t.contact.officeValue}
                  </p>
                </div>
              </div>

              <div data-animate="fade-up" className="flex items-start gap-4">
                <div className="w-9 h-9 bg-brand-surface-muted border border-brand-border flex items-center justify-center text-brand-primary shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-ink">
                    {t.contact.emailTitle}
                  </p>
                  <p className="text-sm text-brand-slate mt-1">
                    {t.contact.emailValue}
                  </p>
                </div>
              </div>

              <div data-animate="fade-up" className="flex items-start gap-4">
                <div className="w-9 h-9 bg-brand-surface-muted border border-brand-border flex items-center justify-center text-brand-primary shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-ink">
                    {t.contact.phoneTitle}
                  </p>
                  <p className="text-sm text-brand-slate mt-1">
                    {t.contact.phoneValue}
                  </p>
                </div>
              </div>

              <div data-animate="fade-up" className="flex items-start gap-4">
                <div className="w-9 h-9 bg-brand-surface-muted border border-brand-border flex items-center justify-center text-brand-primary shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-ink">
                    {t.contact.hoursTitle}
                  </p>
                  <p className="text-sm text-brand-slate mt-1">
                    {t.contact.hoursValue}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Inquiry Form */}
          <div className="lg:col-span-7" data-animate="fade-up">
            <div className="bg-brand-surface-muted border border-brand-border p-8 sm:p-10">
              <h3 className="font-display text-2xl text-brand-ink mb-6">
                {t.contact.formTitle}
              </h3>

              {submissionStatus === "SUCCESS" ? (
                <div
                  ref={statusBannerRef}
                  tabIndex={-1}
                  role="status"
                  aria-live="polite"
                  className="bg-white border border-brand-secondary p-6 text-brand-ink focus:outline-none"
                >
                  <div className="flex items-center gap-3 text-brand-primary font-semibold mb-2">
                    <CheckCircle2 className="w-5 h-5 text-brand-secondary" />
                    <span>{formStates.successTitle}</span>
                  </div>
                  <p className="text-sm text-brand-slate leading-relaxed mb-4">
                    {t.contact.successMessage}
                  </p>
                  <button
                    type="button"
                    onClick={handleSendAnother}
                    className="text-xs font-semibold uppercase tracking-widest text-brand-primary underline"
                  >
                    {formActions.resetButton}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Honeypot field for spam protection */}
                  <div
                    aria-hidden="true"
                    className="hidden"
                    style={{ display: "none" }}
                  >
                    <label htmlFor="home-website-url">Website</label>
                    <input
                      id="home-website-url"
                      name="websiteUrl"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                    />
                  </div>

                  {validationError && (
                    <div
                      role="alert"
                      aria-live="assertive"
                      className="bg-red-50/80 border-l-4 border-red-600 p-4 flex items-start gap-3 text-red-900"
                    >
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-sm font-medium leading-relaxed">
                        {validationError}
                      </p>
                    </div>
                  )}

                  {submissionStatus && (
                    <div
                      ref={statusBannerRef}
                      tabIndex={-1}
                      role="alert"
                      aria-live="assertive"
                      className="bg-red-50/80 border-l-4 border-red-600 p-4 flex items-start gap-3 text-red-900 focus:outline-none"
                    >
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <div className="text-xs sm:text-sm leading-relaxed">
                        <p className="font-semibold mb-1">
                          {submissionStatus === "CONFIGURATION_REQUIRED"
                            ? formStates.configRequiredTitle
                            : formStates.errorTitle}
                        </p>
                        <p>
                          {submissionStatus === "RATE_LIMITED"
                            ? formStates.rateLimitedDescription
                            : submissionStatus === "CONFIGURATION_REQUIRED"
                            ? formStates.configRequiredDescription
                            : formStates.errorDescription}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="client-name"
                        className="block text-xs font-semibold uppercase tracking-wider text-brand-ink mb-2"
                      >
                        {t.contact.nameLabel}
                      </label>
                      <input
                        id="client-name"
                        name="name"
                        type="text"
                        required
                        disabled={isSubmitting}
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (validationError) setValidationError(null);
                        }}
                        placeholder={t.contact.namePlaceholder}
                        className="w-full bg-white border border-brand-border px-4 py-3 text-sm text-brand-ink focus:border-brand-primary focus:outline-none disabled:opacity-60"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="client-email"
                        className="block text-xs font-semibold uppercase tracking-wider text-brand-ink mb-2"
                      >
                        {t.contact.emailLabel}
                      </label>
                      <input
                        id="client-email"
                        name="email"
                        type="email"
                        required
                        disabled={isSubmitting}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (validationError) setValidationError(null);
                        }}
                        placeholder={t.contact.emailPlaceholder}
                        className="w-full bg-white border border-brand-border px-4 py-3 text-sm text-brand-ink focus:border-brand-primary focus:outline-none disabled:opacity-60"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="client-service"
                      className="block text-xs font-semibold uppercase tracking-wider text-brand-ink mb-2"
                    >
                      {t.contact.serviceLabel}
                    </label>
                    <select
                      id="client-service"
                      name="service"
                      disabled={isSubmitting}
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full bg-white border border-brand-border px-4 py-3 text-sm text-brand-ink focus:border-brand-primary focus:outline-none disabled:opacity-60"
                    >
                      {t.contact.serviceOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="client-message"
                      className="block text-xs font-semibold uppercase tracking-wider text-brand-ink mb-2"
                    >
                      {t.contact.messageLabel}
                    </label>
                    <textarea
                      id="client-message"
                      name="message"
                      rows={4}
                      required
                      disabled={isSubmitting}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (validationError) setValidationError(null);
                      }}
                      placeholder={t.contact.messagePlaceholder}
                      className="w-full bg-white border border-brand-border px-4 py-3 text-sm text-brand-ink focus:border-brand-primary focus:outline-none disabled:opacity-60"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-3 bg-brand-primary hover:bg-brand-secondary disabled:opacity-65 disabled:pointer-events-none text-white text-xs font-semibold uppercase tracking-[0.16em] px-8 py-4 transition-colors"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{formActions.submittingButton}</span>
                      </>
                    ) : (
                      <>
                        <span>{t.contact.submitButton}</span>
                        <Send className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
