import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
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

  const elements = gsap.utils.toArray<HTMLElement>(container.querySelectorAll(selector));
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
      });

    ScrollTrigger.batch(elements, {
      start: "top 88%",
      onEnter: reveal,
      // Page reloaded below the element: reveal it when scrolling back up.
      onEnterBack: reveal,
    });
  }, container);

  revealContexts.set(container, ctx);
}
