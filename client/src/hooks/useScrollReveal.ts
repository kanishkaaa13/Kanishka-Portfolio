import { useEffect, useRef, RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/animations";

export interface ScrollRevealOptions {
  delay?: number;
  threshold?: string; // e.g. "top 85%"
  yOffset?: number; // default 24px
  duration?: number; // default 0.55s (550ms, within 500-600ms range)
  once?: boolean;
}

/**
 * Shared hook that fades + translates an element up 24px as it enters the viewport.
 * Uses cubic-bezier(0.16, 1, 0.3, 1) easing and 500-600ms duration.
 * Disables animation if user prefers reduced motion.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  options: ScrollRevealOptions = {}
): RefObject<T | null> {
  const elementRef = useRef<T | null>(null);

  useEffect(() => {
    const el = elementRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      gsap.set(el, { opacity: 1, y: 0, clearProps: "transform" });
      return;
    }

    const {
      delay = 0,
      threshold = "top 85%",
      yOffset = 24,
      duration = 0.55,
      once = true,
    } = options;

    gsap.set(el, { opacity: 0, y: yOffset });

    const anim = gsap.to(el, {
      opacity: 1,
      y: 0,
      duration,
      delay,
      ease: "cubic-bezier(0.16, 1, 0.3, 1)",
      scrollTrigger: {
        trigger: el,
        start: threshold,
        once,
      },
    });

    return () => {
      anim.kill();
      if (anim.scrollTrigger) {
        anim.scrollTrigger.kill();
      }
    };
  }, [options.delay, options.threshold, options.yOffset, options.duration, options.once]);

  return elementRef;
}

/**
 * GSAP ScrollTrigger helper to reveal elements by selector or DOM NodeList.
 * Respects `prefers-reduced-motion`.
 */
export function initScrollReveal(
  targets: string | Element[] | NodeListOf<Element>,
  options: ScrollRevealOptions = {}
) {
  if (typeof window === "undefined") return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const elements =
    typeof targets === "string"
      ? Array.from(document.querySelectorAll(targets))
      : Array.from(targets);

  elements.forEach((el) => {
    if (prefersReducedMotion) {
      gsap.set(el, { opacity: 1, y: 0, clearProps: "transform" });
      return;
    }

    const {
      delay = 0,
      threshold = "top 85%",
      yOffset = 24,
      duration = 0.55,
      once = true,
    } = options;

    gsap.set(el, { opacity: 0, y: yOffset });

    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration,
      delay,
      ease: "cubic-bezier(0.16, 1, 0.3, 1)",
      scrollTrigger: {
        trigger: el,
        start: threshold,
        once,
      },
    });
  });
}
