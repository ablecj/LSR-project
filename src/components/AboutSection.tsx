// "use client";

// import React, { useRef, useEffect } from "react";
// import Image from "next/image";
// import { ArrowUpRight, ShieldCheck, Compass, Scale } from "lucide-react";
// import { useLanguage } from "@/context/LanguageContext";
// import { createSectionReveal } from "@/lib/animations";

// export function AboutSection() {
//   const { t } = useLanguage();
//   const sectionRef = useRef<HTMLElement | null>(null);

//   useEffect(() => {
//     createSectionReveal(sectionRef.current);
//   }, []);

//   const icons = [Scale, Compass, ShieldCheck];

//   return (
//     <section
//       id="about"
//       ref={sectionRef}
//       className="py-24 lg:py-32 bg-white border-b border-brand-border"
//     >
//       <div className="max-w-editorial mx-auto px-6 lg:px-12">
//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
//           {/* Left Column: Editorial Narrative */}
//           <div className="lg:col-span-7">
//             <div
//               data-animate="fade-up"
//               className="inline-flex items-center gap-3 mb-5"
//             >
//               <span className="w-8 h-[2px] bg-brand-secondary" />
//               <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-primary">
//                 {t.about.sectionLabel}
//               </span>
//             </div>

//             <h2
//               data-animate="fade-up"
//               className="font-display text-[clamp(2rem,3.6vw,3.25rem)] text-brand-ink leading-[1.15] tracking-tight mb-6"
//             >
//               {t.about.headline}
//             </h2>

//             <p
//               data-animate="fade-up"
//               className="text-lg sm:text-lg text-brand-ink/90 font-normal leading-relaxed mb-6"
//             >
//               {t.about.leadParagraph}
//             </p>

//             <p
//               data-animate="fade-up"
//               className="text-base text-brand-slate leading-relaxed mb-8"
//             >
//               {t.about.bodyParagraph}
//             </p>

//             {/* Transparent Editorial Placeholder Notice (No fabricated statistics) */}
//             {/* <div
//               data-animate="fade-up"
//               className="bg-brand-surface-muted border-l-2 border-brand-secondary p-4 mb-10 text-xs text-brand-slate leading-relaxed"
//             >
//               {t.about.placeholderNotice}
//             </div> */}

//             {/* Three Practice Pillars */}
//             <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-brand-border">
//               {t.about.pillars.map((pillar, idx) => {
//                 const IconComponent = icons[idx % icons.length];
//                 return (
//                   <div key={pillar.title} data-animate="fade-up" className="pt-2">
//                     <div className="w-9 h-9 bg-brand-secondary-light text-brand-primary flex items-center justify-center mb-4">
//                       <IconComponent className="w-4 h-4" />
//                     </div>
//                     <h3 className="text-sm font-semibold text-brand-ink mb-2">
//                       {pillar.title}
//                     </h3>
//                     <p className="text-xs text-brand-slate leading-relaxed">
//                       {pillar.description}
//                     </p>
//                   </div>
//                 );
//               })}
//             </div>

//             <div data-animate="fade-up" className="mt-10">
//               <a
//                 href="#contact"
//                 className="inline-flex items-center gap-3 bg-brand-primary hover:bg-brand-secondary text-white text-xs font-semibold uppercase tracking-[0.16em] px-7 py-4 transition-colors duration-300"
//               >
//                 <span>{t.about.ctaLabel}</span>
//                 <ArrowUpRight className="w-4 h-4" />
//               </a>
//             </div>
//           </div>

//           {/* Right Column: Editorial Architectural Composition */}
//           <div className="lg:col-span-5" data-animate="fade-up">
//             <div className="relative bg-brand-surface-muted p-4 sm:p-6 border border-brand-border">
//               <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-primary-deep">
//                 <Image
//                   src="/images/about-editorial.webp"
//                   alt={t.about.imageCaptionTitle}
//                   fill
//                   sizes="(max-width: 1024px) 100vw, 42vw"
//                   className="object-cover object-center hover:scale-105 transition-transform duration-700"
//                 />
//               </div>

//               <div className="mt-5 flex items-center justify-between border-t border-brand-border pt-4">
//                 <div>
//                   <p className="text-xs font-semibold uppercase tracking-widest text-brand-primary">
//                     {t.about.imageCaptionTitle}
//                   </p>
//                   <p className="text-xs text-brand-slate mt-0.5">
//                     {t.about.imageCaptionSubtitle}
//                   </p>
//                 </div>
//                 <Image
//                   src="/images/lrs-logo.png"
//                   alt="LRS mark"
//                   width={76}
//                   height={32}
//                   className="h-7 w-auto object-contain"
//                 />
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }


// About section new code
"use client";

import React, { useRef, useEffect } from "react";
import Image from "next/image";
import { ArrowUpRight, ShieldCheck, Compass, Scale } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLanguage } from "@/context/LanguageContext";
import { createSectionReveal, prefersReducedMotion } from "@/lib/animations";
import { ABOUT_STATS } from "@/data/siteContent";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function AboutSection() {
  const { t, locale } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const statsContainerRef = useRef<HTMLDivElement | null>(null);

  // Stats and pillars are keyed by translated labels, so a language change
  // remounts them: re-run the reveal for the new nodes.
  useEffect(() => {
    createSectionReveal(sectionRef.current);
  }, [locale]);

  // GSAP Odometer & Roll-Up Animation
  // Runs for everyone, including prefers-reduced-motion users (shorter, no
  // fade/slide): the count-up is the content, and skipping it left the digits
  // frozen on a misaligned frame.
  useEffect(() => {
    const container = statsContainerRef.current;
    if (!container) return;

    const reduced = prefersReducedMotion();
    const scrollTrigger = () => ({
      trigger: container,
      start: "top 80%",
      once: true,
    });

    const ctx = gsap.context(() => {
      const reels = container.querySelectorAll<HTMLElement>(
        "[data-odometer-reel]"
      );
      const counters = container.querySelectorAll<HTMLElement>(
        "[data-odometer-counter]"
      );

      // 1. Vertical odometer drum roll.
      // Each reel stacks 0-9 twice (20 cells, 5% of the reel each) and rolls one
      // full turn plus the target digit, so every digit visibly moves, even a 0.
      reels.forEach((reel, idx) => {
        const targetDigit = Number(reel.dataset.targetDigit) || 0;
        gsap.fromTo(
          reel,
          { yPercent: 0 },
          {
            yPercent: -(10 + targetDigit) * 5,
            duration: reduced ? 1.2 : 1.8 + idx * 0.15,
            ease: "power3.out",
            scrollTrigger: scrollTrigger(),
          }
        );
      });

      // 2. Numeric counter for screen readers.
      counters.forEach((counterEl) => {
        const endVal = Number(counterEl.dataset.targetValue) || 0;
        const state = { val: 0 };

        gsap.to(state, {
          val: endVal,
          duration: reduced ? 1.2 : 2,
          ease: "power3.out",
          scrollTrigger: scrollTrigger(),
          onUpdate: () => {
            counterEl.textContent = Math.round(state.val).toString();
          },
        });
      });
    }, container);

    return () => ctx.revert();
  }, [locale]);

  const icons = [Scale, Compass, ShieldCheck];
  const stats = t.about.stats ?? ABOUT_STATS.map((item) => ({
    value: item.value,
    suffix: item.suffix,
    label: item.label[locale],
  }));

  return (
    <section
      id="about"
      ref={sectionRef}
      className="py-24 lg:py-32 bg-white border-b border-brand-border"
    >
      <div className="max-w-editorial mx-auto px-6 lg:px-12">
        {/* Top Key Metrics / Odometer Strip (Below Hero Slider, Inside About Section) */}
        <div
          ref={statsContainerRef}
          className="mb-16 lg:mb-24 pb-12 lg:pb-16 border-b border-brand-border"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 divide-y md:divide-y-0 md:divide-x divide-brand-border">
            {stats.map((stat, idx) => {
              const digits = String(stat.value).split("");

              return (
                <div
                  key={stat.label}
                  data-animate="fade-up"
                  className={`${
                    idx > 0 ? "pt-8 md:pt-0 md:pl-8 lg:pl-12" : ""
                  } flex flex-col`}
                >
                  <div className="flex items-center gap-2.5 mb-3">
                    <span className="w-2 h-2 bg-brand-secondary inline-block" />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-slate">
                      0{idx + 1}
                    </span>
                  </div>

                  {/* Odometer Number Display.
                      Lining figures keep every digit on the baseline (Cormorant
                      defaults to old-style, whose 3/4/5/7/9 drop below it), and
                      cells taller than the glyphs keep the neighbouring digits of
                      the reel out of the window; the mask softens the roll. */}
                  <div
                    className="font-display text-[clamp(2.75rem,4.5vw,4.25rem)] font-semibold text-brand-primary leading-none tracking-tight flex items-baseline select-none mb-3 [font-variant-numeric:lining-nums]"
                    aria-label={`${stat.value}${stat.suffix} ${stat.label}`}
                  >
                    <div
                      aria-hidden="true"
                      className="inline-flex items-baseline overflow-hidden h-[1.2em] leading-[1.2em] [mask-image:linear-gradient(transparent,#000_18%,#000_82%,transparent)]"
                    >
                      {digits.map((digit, dIdx) => (
                        <span
                          key={dIdx}
                          className="relative inline-block overflow-hidden h-[1.2em]"
                        >
                          <span
                            data-odometer-reel
                            data-target-digit={digit}
                            className="flex flex-col will-change-transform"
                          >
                            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num, cellIdx) => (
                              <span
                                key={cellIdx}
                                className="h-[1.2em] leading-[1.2em] block text-center"
                              >
                                {num}
                              </span>
                            ))}
                          </span>
                        </span>
                      ))}
                    </div>
                    <span className="text-brand-secondary ml-0.5 font-sans font-semibold text-[0.7em]">
                      {stat.suffix}
                    </span>

                    {/* Screen-reader live value fallback */}
                    <span
                      data-odometer-counter
                      data-target-value={stat.value}
                      className="sr-only"
                    >
                      {stat.value}
                    </span>
                  </div>

                  {/* Metric Label */}
                  <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-brand-ink leading-snug">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Editorial Narrative */}
          <div className="lg:col-span-7">
            <div
              data-animate="fade-up"
              className="inline-flex items-center gap-3 mb-5"
            >
              <span className="w-8 h-[2px] bg-brand-secondary" />
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-primary">
                {t.about.sectionLabel}
              </span>
            </div>

            <h2
              data-animate="fade-up"
              className="font-display text-[clamp(2rem,3.6vw,3.25rem)] text-brand-ink leading-[1.15] tracking-tight mb-6"
            >
              {t.about.headline}
            </h2>

            <p
              data-animate="fade-up"
              className="text-lg sm:text-lg text-brand-ink/90 font-normal leading-relaxed mb-6"
            >
              {t.about.leadParagraph}
            </p>

            <p
              data-animate="fade-up"
              className="text-base text-brand-slate leading-relaxed mb-8"
            >
              {t.about.bodyParagraph}
            </p>

            {/* Three Practice Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-brand-border">
              {t.about.pillars.map((pillar, idx) => {
                const IconComponent = icons[idx % icons.length];
                return (
                  <div key={pillar.title} data-animate="fade-up" className="pt-2">
                    <div className="w-9 h-9 bg-brand-secondary-light text-brand-primary flex items-center justify-center mb-4">
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-brand-ink mb-2">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-brand-slate leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div data-animate="fade-up" className="mt-10">
              <a
                href="#contact"
                className="inline-flex items-center gap-3 bg-brand-primary hover:bg-brand-secondary text-white text-xs font-semibold uppercase tracking-[0.16em] px-7 py-4 transition-colors duration-300"
              >
                <span>{t.about.ctaLabel}</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Column: Editorial Architectural Composition */}
          <div className="lg:col-span-5" data-animate="fade-up">
            <div className="relative bg-brand-surface-muted p-4 sm:p-6 border border-brand-border">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-primary-deep">
                <Image
                  src="/images/about-editorial.webp"
                  alt={t.about.imageCaptionTitle}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center hover:scale-105 transition-transform duration-700"
                />
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-brand-border pt-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-brand-primary">
                    {t.about.imageCaptionTitle}
                  </p>
                  <p className="text-xs text-brand-slate mt-0.5">
                    {t.about.imageCaptionSubtitle}
                  </p>
                </div>
                <Image
                  src="/images/lrs-logo.png"
                  alt="LRS mark"
                  width={76}
                  height={32}
                  className="h-7 w-auto object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

