import { useEffect, useRef, useState } from "react";
import { Github, Moon, Sun, Command, Menu, X, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { Theme } from "../../utils/constants";
import { SECTION_OFFSET } from "../../utils/smoothScroll";
import { profile } from "../../data/profile";

const links = ["Projects", "Contributions", "Tools", "Skills", "About", "Contact"];
const sectionIds = ["home", ...links.map(x => x.toLowerCase())];

export default function Navbar({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    let frame = 0;
    let dirty = true;
    let current = "home";
    let scrolledNow = false;
    let positions: { id: string; top: number }[] = [];
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    const measure = () => { dirty = true; queue(); };
    function update() {
      frame = 0;
      const y = window.scrollY;
      if (dirty) {
        dirty = false;
        positions = sectionIds.flatMap(id => {
          const el = document.getElementById(id);
          return el ? [{ id, top: el.getBoundingClientRect().top + y }] : [];
        });
        if (positions.length === sectionIds.length) observer.disconnect();
      }
      const nextScrolled = scrolledNow ? y > 12 : y > 26;
      if (nextScrolled !== scrolledNow) { scrolledNow = nextScrolled; setScrolled(nextScrolled); }
      let next = "home";
      for (const { id, top } of positions) { if (top <= y + SECTION_OFFSET + 20) next = id; }
      if (next !== current) { current = next; setActive(next); }
    }
    const observer = new MutationObserver(measure);
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(document.body);
    observer.observe(document.getElementById("root") ?? document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); resizeObserver.disconnect(); window.removeEventListener("scroll", queue); window.removeEventListener("resize", measure); };
  }, []);
  useEffect(() => {
    if (!menuOpen) return;
    function escape(e: KeyboardEvent) { if (e.key === "Escape") { setMenuOpen(false); menuButton.current?.focus(); } }
    function outside(e: PointerEvent) { if (!header.current?.contains(e.target as Node)) setMenuOpen(false); }
    const desktop = window.matchMedia("(min-width: 960px)");
    function resize() { if (desktop.matches) setMenuOpen(false); }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    desktop.addEventListener("change", resize);
    return () => { document.removeEventListener("keydown", escape); document.removeEventListener("pointerdown", outside); desktop.removeEventListener("change", resize); };
  }, [menuOpen]);

  function openCommands() {
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("open-command-palette"));
  }
  return (
    <header ref={header} className={`portfolio-nav ${scrolled ? "portfolio-nav-scrolled" : ""}`}>
      <div className="portfolio-nav-inner">
        <a className="portfolio-wordmark font-funnel" href="#home" onClick={() => setMenuOpen(false)} aria-label="Saurabh — Home">Saurabh</a>
        <nav className="portfolio-desktop-nav" aria-label="Main navigation">
          {links.map(label => {
            const id = label.toLowerCase();
            return <a href={`#${id}`} key={id} aria-current={active === id ? "location" : undefined}>{active === id && <motion.span className="nav-active-indicator" layoutId={reduced ? undefined : "nav-active-indicator"} transition={{ type: "spring", stiffness: 390, damping: 34 }} aria-hidden="true" />}<span className="nav-link-label">{label}</span></a>;
          })}
        </nav>
        <div className="portfolio-nav-actions">
          <a className="portfolio-nav-icon portfolio-nav-github" href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Github size={18} /></a>
          <button type="button" className="portfolio-nav-icon" onClick={openCommands} aria-label="Open command palette" title="Open command palette (Ctrl/⌘ + K)"><Command size={17} /></button>
          <button type="button" className="portfolio-nav-icon" data-theme-toggle onClick={onToggleTheme} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} title={theme === "dark" ? "Light mode" : "Dark mode"}>
            <span className="theme-toggle-icon" key={theme} aria-hidden="true">
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </span>
          </button>
          <button ref={menuButton} type="button" className="portfolio-nav-icon portfolio-mobile-toggle" aria-expanded={menuOpen} aria-controls={menuOpen ? "portfolio-mobile-menu" : undefined} aria-label={menuOpen ? "Close navigation" : "Open navigation"} onClick={() => setMenuOpen(x => !x)}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.nav id="portfolio-mobile-menu" aria-label="Mobile navigation" className="portfolio-mobile-menu" initial={reduced ? false : { opacity:0, y:-8 }} animate={{ opacity:1,y:0 }} exit={reduced ? undefined : { opacity:0,y:-8 }} transition={{ duration:.18 }}>
            {links.map((label, i) => <motion.a key={label} href={`#${label.toLowerCase()}`} aria-current={active === label.toLowerCase() ? "location" : undefined} onClick={() => setMenuOpen(false)} initial={reduced ? false : { opacity: .4, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .25, delay: reduced ? 0 : i * .035 }}>{label}<ArrowUpRight size={18} /></motion.a>)}
            <a href={profile.github} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)}>GitHub <Github size={19} /></a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
