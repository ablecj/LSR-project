"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Linkedin, Globe, Mail, Phone, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { MALTA_SERVICES_DATA } from "@/data/services";
import { createSectionReveal } from "@/lib/animations";

export function Footer() {
  const { locale, t } = useLanguage();
  const footerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    createSectionReveal(footerRef.current);
  }, [locale]);

  return (
    <footer
      ref={footerRef}
      className="relative bg-brand-primary-deep text-white overflow-hidden border-t-2 border-brand-secondary">
      {/* Subtle Oversized Brand Orbital Watermark Inspired by LRS Globe Logo */}
               <Image
    src="/images/banner-img/banner-2.webp"
    alt=""
    fill
    sizes="520px"
    className="object-cover opacity-20"
  />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -bottom-28 w-[520px] h-[520px] opacity-[0.06]"
      >

        <svg viewBox="0 0 400 400" fill="none" className="w-full h-full">
          <circle
            cx="200"
            cy="200"
            r="170"
            stroke="#10A5AC"
            strokeWidth="18"
            strokeDasharray="260 90"
          />
          <circle
            cx="200"
            cy="200"
            r="125"
            stroke="#FFFFFF"
            strokeWidth="22"
            strokeDasharray="210 80"
          />
          <circle
            cx="200"
            cy="200"
            r="78"
            stroke="#10A5AC"
            strokeWidth="16"
            strokeDasharray="150 60"
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-editorial mx-auto px-6 lg:px-12 pt-20 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-white/15">
          {/* Column 1: Brand Identity */}
          <div data-animate="fade-up" className="lg:col-span-4">
            <Link href="/" className="inline-block mb-6">
              <Image
                src="/images/lrs-logo-light.png"
                alt="LRS — Legal & Relocation Services"
                width={180}
                height={76}
                className="h-12 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-white/75 leading-relaxed mb-6 max-w-sm">
              {t.footer.brandStatement}
            </p>
            <div className="flex items-center gap-3">
              <Link
                href="/contact"
                aria-label="LinkedIn Placeholder"
                className="w-9 h-9 border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:border-brand-secondary transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </Link>
              <Link
                href="/services"
                aria-label="Global Network"
                className="w-9 h-9 border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:border-brand-secondary transition-colors"
              >
                <Globe className="w-4 h-4" />
              </Link>
              <a
                href="mailto:gilby@lrs-global.com"
                aria-label="Email Advisory Desk"
                className="w-9 h-9 border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:border-brand-secondary transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div data-animate="fade-up" className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary mb-5">
              {t.footer.navigationHeading}
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li>
                <Link href="/" className="hover:text-brand-secondary transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-brand-secondary transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-brand-secondary transition-colors">
                  {t.nav.services}
                </Link>
              </li>
              <li>
                <Link href="/#team" className="hover:text-brand-secondary transition-colors">
                  {t.nav.team}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-brand-secondary transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Practice Areas / Malta Programmes */}
          <div data-animate="fade-up" className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary mb-5">
              {t.footer.practiceHeading}
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              {MALTA_SERVICES_DATA.map((service) => (
                <li key={service.id}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="hover:text-brand-secondary transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>{service.title[locale]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Coordinates */}
          <div data-animate="fade-up" className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-secondary mb-4">
              {t.footer.contactHeading}
            </h3>
            <span className="inline-block text-[10px] uppercase tracking-widest bg-white/10 text-brand-secondary px-2.5 py-1 mb-4">
              {t.footer.placeholderBadge}
            </span>
            <div className="space-y-3 text-sm text-white/80">
              <p className="text-xs leading-relaxed text-white/70">
                {t.contact.officeValue}
              </p>
              <p className="flex items-center gap-2 text-xs">
                <Mail className="w-3.5 h-3.5 text-brand-secondary shrink-0" />
                <a
                  href={`mailto:${t.contact.emailValue}`}
                  className="hover:text-brand-secondary transition-colors"
                >
                  {t.contact.emailValue}
                </a>
              </p>
              <p className="flex items-center gap-2 text-xs">
                <Phone className="w-3.5 h-3.5 text-brand-secondary shrink-0" />
                <a
                  href={`tel:${t.contact.phoneValue.replace(/\s+/g, "")}`}
                  className="hover:text-brand-secondary transition-colors"
                >
                  {t.contact.phoneValue}
                </a>
              </p>
              <div className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-brand-secondary hover:text-white transition-colors"
                >
                  <span>{t.nav.inquireCta}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div data-animate="fade-up" className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/60">
          <p>{t.footer.copyright}</p>
          <div className="flex items-center gap-6">
            <Link href="/contact" className="hover:text-white transition-colors">
              {t.footer.privacyPolicy}
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              {t.footer.termsOfEngagement}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}