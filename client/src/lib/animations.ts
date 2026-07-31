import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

// Register GSAP plugins once in this shared setup file
gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

let lenisInstance: Lenis | null = null;

/**
 * Initializes Lenis smooth scrolling and syncs it with GSAP ScrollTrigger.
 * Respects `prefers-reduced-motion` settings.
 */
export function initSmoothScroll(): Lenis | null {
  if (typeof window === "undefined") return null;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReducedMotion) {
    console.log("[Motion] prefers-reduced-motion is active. Lenis smooth scroll disabled.");
    return null;
  }

  if (lenisInstance) {
    return lenisInstance;
  }

  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: "vertical",
    gestureOrientation: "vertical",
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 2,
  });

  lenisInstance = lenis;

  // Synchronize Lenis scrolling with GSAP ScrollTrigger
  lenis.on("scroll", ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);

  return lenis;
}

/**
 * Helper to get the active Lenis instance.
 */
export function getLenis(): Lenis | null {
  return lenisInstance;
}

/**
 * Initializes education card animations with staggered fade + rise on scroll-into-view.
 * 150ms stagger between cards.
 */
export function initEducationCards(): void {
  if (typeof window === "undefined") return;

  const cards = document.querySelectorAll<HTMLElement>(".edu-card");
  if (cards.length === 0) return;

  const observerOptions = {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting && !entry.target.classList.contains("animated-in")) {
        entry.target.classList.add("animated-in");

        gsap.to(entry.target, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "cubic-bezier(0.16, 1, 0.3, 1)",
          delay: index * 0.15,
        });
      }
    });
  }, observerOptions);

  cards.forEach((card) => {
    gsap.set(card, { opacity: 0, y: 20 });
    observer.observe(card);
  });
}

/**
 * Initializes proficiency bar animations that fill on scroll-into-view.
 * Staggered animation with 100ms delays between each bar.
 */
export function initProficiencyBars(): void {
  if (typeof window === "undefined") return;

  const bars = document.querySelectorAll<HTMLElement>(".sh-bar-fill");
  if (bars.length === 0) return;

  const observerOptions = {
    threshold: 0.2,
    rootMargin: "0px 0px -100px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !entry.target.classList.contains("animated")) {
        entry.target.classList.add("animated");
        
        // Get the width value from data attribute
        const width = (entry.target as HTMLElement).parentElement?.querySelector(
          ".sh-label span:last-child"
        )?.textContent || "100";
        const percentage = parseInt(width) || 100;
        
        // Trigger the animation
        gsap.to(entry.target, {
          width: `${percentage}%`,
          duration: 1.5,
          ease: "power3.out",
          delay: Array.from(bars).indexOf(entry.target as HTMLElement) * 0.1,
        });
      }
    });
  }, observerOptions);

  bars.forEach((bar) => observer.observe(bar));
}
