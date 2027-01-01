import { useEffect } from "react";

// One observer for late-loaded headings/cards; content is never hidden.
export function usePortfolioReveal() {
  useEffect(() => {
    const root = document.getElementById("root");
    if (!root || !("IntersectionObserver" in window)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const selector = ".portfolio-section-heading, .work-card, .more-project-card, .oss-repo, .capability-card";
    const seen = new WeakSet<Element>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("portfolio-revealed");
        observer.unobserve(entry.target);
      }
    }, { threshold: .12 });
    function register(node: Node) {
      if (!(node instanceof Element)) return;
      const candidates = Array.from(node.querySelectorAll(selector));
      if (node.matches(selector)) candidates.unshift(node);
      for (const candidate of candidates) {
        if (seen.has(candidate)) continue;
        seen.add(candidate);
        observer.observe(candidate);
      }
    }
    register(root);
    const mutations = new MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) register(node);
    });
    mutations.observe(root, { childList:true, subtree:true });
    return () => { observer.disconnect(); mutations.disconnect(); };
  }, []);
}
