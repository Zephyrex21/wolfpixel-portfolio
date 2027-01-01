export const SECTION_OFFSET = 100;

export function scrollToTarget(target: string | HTMLElement, updateHistory = true) {
  const id = typeof target === "string" ? target.replace(/^#/, "") : target.id;
  const el = typeof target === "string" ? document.getElementById(id) : target;
  if (!el) {
    if (id) { window.dispatchEvent(new Event("portfolio-reveal-sections")); location.hash = id; }
    return;
  }
  if (updateHistory && id && location.hash !== "#" + id) history.pushState(null, "", "#" + id);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
}
