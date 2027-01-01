import React, { memo, useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Download, Github, Linkedin, Mail, Code2 } from "lucide-react";
import YourImg from "/assets/photo-cutout.webp";
import { useInView, useReducedMotion } from "framer-motion";
import CountUp from "../CountUp";
import { profile } from "../../data/profile";
import { showcasedProjectCount } from "../../data/projects";
import TypewriterRoles from "./TypewriterRoles";
import { useGithubStats } from "../../utils/useGithubStats";

const socials = [
  { href: profile.github, icon: Github, label: "GitHub" },
  { href: profile.linkedin, icon: Linkedin, label: "LinkedIn" },
  { href: profile.codolio, icon: Code2, label: "Codolio" },
  { href: `mailto:${profile.email}`, icon: Mail, label: "Email" },
];

function HeroMetric({ target, duration, suffix, label, href, enabled }: {target:number; duration:number; suffix?:string; label:string; href?:string; enabled:boolean}) {
  const Tag = href ? "a" : "div";
  return <Tag className="hero-stat" href={href} target={href ? "_blank" : undefined} rel={href ? "noopener noreferrer" : undefined}>
    <strong><CountUp target={target} suffix={suffix} duration={duration} enabled={enabled} startRatio={0} /></strong>
    <span>{label}{href && <> <ArrowUpRight size={12} aria-hidden="true" /></>}</span>
  </Tag>;
}

function PortraitOrbit() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref);
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  return <>
    <div ref={ref} className="portrait-orbit" data-orbit-running={visible && !paused && !reduced} aria-hidden="true">
      <div className="portrait-orbit-inner" />
      <div className="portrait-orbit-track">
        <span className="orbit-chip orbit-chip-code"><span><Code2 size={16} /></span></span>
        <span className="orbit-chip orbit-chip-ai"><span>AI</span></span>
        <span className="orbit-chip orbit-chip-ts"><span>TS</span></span>
        <span className="orbit-chip orbit-chip-py"><span>Py</span></span>
        <i className="orbit-dot orbit-dot-top" /><i className="orbit-dot orbit-dot-right" />
        <i className="orbit-dot orbit-dot-bottom" /><i className="orbit-dot orbit-dot-left" />
      </div>
      <div className="portrait-orbit-arc" />
    </div>
    {!reduced && <button className="portrait-orbit-control" type="button" aria-label={paused ? "Resume portrait orbit" : "Pause portrait orbit"} title={paused ? "Resume orbit" : "Pause orbit"} onClick={() => setPaused(value => !value)}>{paused ? "▶" : "Ⅱ"}</button>}
  </>;
}

const Hero: React.FC = () => {
  const { repoCount, isLive } = useGithubStats();
  const [hasScrolled,setHasScrolled] = useState(false);
  useEffect(() => {
    const initialY = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - initialY) < 2) return;
      setHasScrolled(true);
      window.removeEventListener("scroll",onScroll);
    };
    window.addEventListener("scroll",onScroll,{passive:true});
    return () => window.removeEventListener("scroll",onScroll);
  }, []);
  return (
    <section id="home" className="portfolio-shell hero-section scroll-mt-24">
      <div className="hero-grid">
        <div className="hero-copy min-w-0">
          <p className="hero-overline hero-enter" style={{ animationDelay: ".06s" }}><span className="hero-availability-dot" aria-hidden="true" /> Open to Summer 2027 internships</p>
          <h1 className="hero-name font-funnel" aria-label="Saurabh Raj Shekhar"><span className="hero-name-line" aria-hidden="true"><span>Saurabh Raj</span></span><span className="hero-name-line" aria-hidden="true"><span>Shekhar<span className="hero-period">.</span></span></span></h1>
          <div className="hero-role hero-enter" style={{ animationDelay: ".22s" }}><TypewriterRoles /></div>
          <p className="hero-description">Computer Science and Data Science undergraduate at NSUT Delhi. Building applied AI systems, data-driven tools and full-stack products with a focus on reliability and usable experiences.</p>

          <div className="hero-actions hero-enter" style={{ animationDelay: ".37s" }}>
            <a href="#projects" className="portfolio-button portfolio-button-primary">Explore projects <ArrowDownRight size={17} aria-hidden="true" /></a>
            <a href={profile.resumeHref} download={profile.resumeFileName} className="portfolio-button portfolio-button-secondary">Download CV <Download size={16} aria-hidden="true" /></a>
          </div>
          <div className="hero-socials hero-enter" style={{ animationDelay: ".43s" }}>
            {socials.map(({ href, icon: Icon, label }) => (
              <a key={label} href={href} target={label === "Email" ? undefined : "_blank"} rel={label === "Email" ? undefined : "noopener noreferrer"} aria-label={label} title={label} className="hero-social-link"><Icon size={18} aria-hidden="true" /></a>
            ))}
            <a href={profile.echo} target="_blank" rel="noopener noreferrer" className="hero-echo-link">Meet ECHO <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
        </div>

        <div className="hero-portrait">
          <div className="portrait-halo" aria-hidden="true" />
          <PortraitOrbit />
          <picture className="contents"><source media="(max-width: 767px)" srcSet="/assets/photo-cutout-640.webp" /><img src={YourImg} alt="Saurabh Raj Shekhar" width={1254} height={1254} fetchPriority="high" loading="eager" decoding="async" className="hero-photo" /></picture>
          <div className="portrait-caption">
            <span>NSUT · B.Tech CSDS</span><span>2024–2028</span>
          </div>
        </div>
      </div>

      <div className="hero-stats hero-enter" style={{ animationDelay: ".48s" }} aria-label="Portfolio statistics">
        <HeroMetric enabled={hasScrolled} target={showcasedProjectCount} duration={.85} label="Projects showcased" />
        <HeroMetric enabled={hasScrolled} target={repoCount} suffix={isLive ? "" : "+"} duration={1} href={profile.github} label="Public GitHub repos" />
        <HeroMetric enabled={hasScrolled} target={profile.dsaSolved} suffix="+" duration={1.1} href={profile.codolio} label="DSA problems" />
      </div>
    </section>
  );
};
export default memo(Hero);
