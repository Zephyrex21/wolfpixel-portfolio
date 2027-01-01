import Lenis from "lenis";

let lenisInstance: Lenis | null = null;
let rafHandle: number | null = null;
let cleanupVisibility: (() => void) | undefined;

/**
 * Initializes the shared Lenis smooth-scroll instance and starts its
 * animation loop. No-ops (returns null) if the user prefers reduced
 * motion — falls back to native scrolling entirely in that case.
 */
export function initSmoothScroll(): Lenis | null {
  if (typeof window === "undefined") return null;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) return null;

  lenisInstance = new Lenis({
    duration: 1.1,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  });

  const raf = (time: number) => {
    lenisInstance?.raf(time);
    rafHandle = requestAnimationFrame(raf);
  };
  function syncVisibility() {
    if (rafHandle !== null) cancelAnimationFrame(rafHandle);
    rafHandle = document.hidden ? null : requestAnimationFrame(raf);
  }
  document.addEventListener("visibilitychange", syncVisibility);
  cleanupVisibility = () => document.removeEventListener("visibilitychange", syncVisibility);
  syncVisibility();

  return lenisInstance;
}

export function destroySmoothScroll() {
  cleanupVisibility?.();
  cleanupVisibility = undefined;
  if (rafHandle !== null) cancelAnimationFrame(rafHandle);
  lenisInstance?.destroy();
  lenisInstance = null;
  rafHandle = null;
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

/** Scrolls to a selector or element, routed through Lenis when active. */
export function scrollToTarget(
  target: string | HTMLElement,
  offset = -90,
) {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { offset, duration: 1.2 });
    return;
  }
  const el =
    typeof target === "string" ? document.querySelector(target) : target;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  el?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
}
