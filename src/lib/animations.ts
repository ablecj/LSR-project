import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Site-wide switch. `false`: every GSAP animation plays for everyone, even when
 * the OS has "animations off" (Windows "Show animations", Android "Remove
 * animations", iOS "Reduce Motion"). Set `true` to skip them for those visitors.
 * If you do, also add `and (prefers-reduced-motion: no-preference)` to the
 * no-flash rule in globals.css, or the hero text they skip waits for its 3s
 * failsafe.
 */
const RESPECT_REDUCED_MOTION = false;

export function prefersReducedMotion(): boolean {
  if (!RESPECT_REDUCED_MOTION || typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// One live reveal context per container. Re-running (locale change, StrictMode
// remount, client-side navigation) reverts the old one instead of stacking tweens.
const revealContexts = new Map<HTMLElement, gsap.Context>();

/**
 * Fade-up every `[data-animate='fade-up']` inside `container`, each one when
 * *it* reaches the viewport (not when the whole section does), so elements low
 * in a tall section are still animated when the user actually gets to them.
 *
 * Reduced-motion users get an opacity-only fade (no movement) instead of nothing,
 * so the page never looks like the animations are broken.
 */
export function createSectionReveal(
  container: HTMLElement | null,
  selector: string = "[data-animate='fade-up']"
) {
  if (!container) return;

  revealContexts.forEach((ctx, el) => {
    if (el === container || !el.isConnected) {
      ctx.revert();
      revealContexts.delete(el);
    }
  });

  // Outermost targets only: a target inside another already moves with it, and
  // animating both doubles the travel and the delay.
  const elements = gsap.utils
    .toArray<HTMLElement>(container.querySelectorAll(selector))
    .filter((el) => !el.parentElement?.closest(selector));
  if (!elements.length) return;

  const reduced = prefersReducedMotion();

  const ctx = gsap.context(() => {
    gsap.set(elements, { autoAlpha: 0, y: reduced ? 0 : 36 });

    const reveal = (batch: Element[]) =>
      gsap.to(batch, {
        y: 0,
        autoAlpha: 1,
        duration: reduced ? 0.6 : 0.9,
        stagger: reduced ? 0 : 0.12,
        ease: "power3.out",
        overwrite: true,
        // Drop the finished transform: it would leave a stacking context and a
        // containing block for fixed-position children on every revealed element.
        clearProps: "transform",
      });

    ScrollTrigger.batch(elements, {
      // "top 88%", but never past the end of the page: footer elements can't reach
      // 88% of the viewport, so they trigger once scrolled to the bottom instead.
      // (Not clamp(): that pins start at 0 and in-view-at-load elements never fire.)
      start: (self) => {
        const el = self.trigger as HTMLElement;
        const natural =
          el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.88;
        return Math.min(natural, ScrollTrigger.maxScroll(window) - 2);
      },
      onEnter: reveal,
      // Page reloaded below the element: reveal it when scrolling back up.
      onEnterBack: reveal,
    });
  }, container);

  revealContexts.set(container, ctx);
}
