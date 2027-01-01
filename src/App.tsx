import { flushSync } from "react-dom";
import { useEffect, useLayoutEffect, useState, useCallback, useRef, lazy, Suspense } from "react";
import AppRoutes from "./routes/AppRoutes";
import { MotionConfig } from "framer-motion";
import { Theme } from "./utils/constants";
import { scrollToTarget } from "./utils/smoothScroll";
import { printConsoleEasterEgg } from "./utils/consoleEasterEgg";
import ErrorBoundary from "./components/ErrorBoundary";
const CommandPalette = lazy(() => import("./components/CommandPalette"));
import ScrollProgress from "./components/ScrollProgress";
import BackToTop from "./components/BackToTop";
import EchoLauncher from "./components/EchoLauncher";
import { usePortfolioReveal } from "./utils/usePortfolioReveal";
import "./portfolio-polish.css";

// Lazy-loaded: a hidden Easter egg most visitors never trigger, so it
// shouldn't cost anything in the main bundle for the ones who don't.
const SortVisualizer = lazy(() => import("./components/SortVisualizer"));

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const stored = document.documentElement.getAttribute("data-theme");
  if (stored === "dark" || stored === "light") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function App() {
  usePortfolioReveal();
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [sortRequested, setSortRequested] = useState(false);
  const [commandsRequested, setCommandsRequested] = useState(false);
  useEffect(() => {
    if (commandsRequested) return;
    const open = () => setCommandsRequested(true);
    const key = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" &&
          !document.querySelector('dialog[open], [data-dialog-active][aria-label="Sort visualizer"]')) {
        event.preventDefault();
        open();
      }
    };
    window.addEventListener("open-command-palette", open);
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("open-command-palette", open); window.removeEventListener("keydown", key); };
  }, [commandsRequested]);
  useEffect(() => {
    const requestSort = () => setSortRequested(true);
    window.addEventListener("open-sort-visualizer", requestSort);
    return () => window.removeEventListener("open-sort-visualizer", requestSort);
  }, []);
  const themeVeil = useRef<HTMLDivElement>(null);
  const themeBusy = useRef(false);

  // Fun touch for anyone who actually opens devtools — a meaningful
  // chunk of this site's real audience.
  useEffect(() => {
    printConsoleEasterEgg();
  }, []);

  // Commit the new palette once. Only a small, compositor-friendly opacity
  // animation runs afterward; no document snapshot or per-element tween.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const previous = root.getAttribute("data-theme");
    const changed = previous !== theme;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (changed) root.classList.add("theme-switching");
    root.setAttribute("data-theme", theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0d0d0d" : "#f6f5f2");
    try { window.localStorage.setItem("theme", theme); } catch { /* storage may be blocked */ }
    if (!changed) return;

    const veil = themeVeil.current;
    const animation = !themeBusy.current && !reduced && veil && typeof veil.animate === "function"
      ? veil.animate([{ opacity: 0.18 }, { opacity: 0 }], {
          duration: 240, easing: "cubic-bezier(.2,.7,.25,1)"
        })
      : null;
    // Keep existing hover transitions from interpolating the entire palette.
    // Remove the guard after the new styles have painted.
    let frame = 0;
    let nextFrame = 0;
    frame = requestAnimationFrame(() => {
      nextFrame = requestAnimationFrame(() => root.classList.remove("theme-switching"));
    });
    return () => {
      animation?.cancel();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(nextFrame);
      root.classList.remove("theme-switching");
    };
  }, [theme]);

  // Native smooth scroll + a single delegated handler so every
  // `href="#section"` link sitewide (navbar, footer, mobile menu)
  // routes through it consistently.
  useEffect(() => {

    // A direct section or case-study URL may arrive before a lazy section exists.
    let anchorFrame = 0;
    let anchorObserver: MutationObserver | undefined;
    let anchorTimeout = 0;
    const scrollInitialAnchor = () => {
      const id = window.location.hash.slice(1);
      if (!id) return true;
      const element = document.getElementById(id);
      if (!element) return false;
      anchorFrame = requestAnimationFrame(() => element.scrollIntoView({ behavior: "instant", block: "start" }));
      return true;
    };
    const syncAnchor = () => {
      anchorObserver?.disconnect();
      clearTimeout(anchorTimeout);
      cancelAnimationFrame(anchorFrame);
      if (window.location.hash) window.dispatchEvent(new Event("portfolio-reveal-sections"));
      if (!scrollInitialAnchor()) {
      anchorObserver = new MutationObserver(() => {
        if (scrollInitialAnchor()) { anchorObserver?.disconnect(); clearTimeout(anchorTimeout); }
      });
      anchorObserver.observe(document.body, { childList: true, subtree: true });
      anchorTimeout = window.setTimeout(() => anchorObserver?.disconnect(), 8000);
      }
    };
    syncAnchor();
    window.addEventListener("popstate", syncAnchor);
    window.addEventListener("hashchange", syncAnchor);

    const handleAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement)?.closest?.(
        'a[href^="#"]',
      ) as HTMLAnchorElement | null;
      if (!anchor || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (anchor.classList.contains("skip-link")) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const el = document.getElementById(hash.slice(1));
      if (!el) { window.dispatchEvent(new Event("portfolio-reveal-sections")); return; }
      e.preventDefault();
      scrollToTarget(el);
      if (e.detail === 0) {
        if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
        el.focus({ preventScroll: true });
      }
    };

    document.addEventListener("click", handleAnchorClick);

    return () => {
      document.removeEventListener("click", handleAnchorClick);
      window.removeEventListener("popstate", syncAnchor);
      window.removeEventListener("hashchange", syncAnchor);
      cancelAnimationFrame(anchorFrame);
      anchorObserver?.disconnect();
      clearTimeout(anchorTimeout);

    };
  }, []);

  const toggleTheme = useCallback(() => {
    if (themeBusy.current) return;
    const update = () => setTheme(current => current === "dark" ? "light" : "dark");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !document.startViewTransition) {
      update();
      return;
    }
    const button = document.querySelector<HTMLElement>("[data-theme-toggle]");
    const box = button?.getBoundingClientRect();
    const x = box ? box.x + box.width / 2 : innerWidth / 2;
    const y = box ? box.y + box.height / 2 : innerHeight / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const root = document.documentElement;
    root.style.setProperty("--theme-reveal-origin", `${x}px ${y}px`);
    root.style.setProperty("--theme-reveal-radius", `${radius}px`);
    root.classList.add("theme-circular-reveal");
    themeBusy.current = true;
    const finish = () => {
      themeBusy.current = false;
      root.classList.remove("theme-circular-reveal");
      root.style.removeProperty("--theme-reveal-origin");
      root.style.removeProperty("--theme-reveal-radius");
    };
    try {
      const transition = document.startViewTransition(() => flushSync(update));
      void transition.ready.catch(() => {});
      void transition.finished.then(finish, finish);
    } catch {
      finish();
      update();
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={themeVeil} className="theme-veil" aria-hidden="true" />
      <ScrollProgress />
      {commandsRequested && <ErrorBoundary section="Command palette"><Suspense fallback={null}><CommandPalette theme={theme} onToggleTheme={toggleTheme} /></Suspense></ErrorBoundary>}
      {sortRequested && <ErrorBoundary section="Sort visualizer"><Suspense fallback={null}><SortVisualizer /></Suspense></ErrorBoundary>}
      <AppRoutes theme={theme} onToggleTheme={toggleTheme} />
      <BackToTop />
      {window.location.pathname === "/" && <ErrorBoundary section="ECHO"><EchoLauncher /></ErrorBoundary>}
    </MotionConfig>
  );
}

export default App;
