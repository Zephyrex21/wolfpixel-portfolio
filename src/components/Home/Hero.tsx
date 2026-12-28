import React, { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Download, Github, Linkedin, Mail, Code2 } from "lucide-react";
import YourImg from "/assets/photo-cutout.webp";
import CVPDF from "/assets/resume.pdf";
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

const Hero: React.FC = () => {
  const { repoCount, isLive } = useGithubStats();
  const reduced = useReducedMotion();
  return (
    <section id="home" className="portfolio-shell hero-section scroll-mt-24">
      <div className="hero-grid">
        <motion.div
          initial={false}
          className="hero-copy min-w-0"
        >
          <p className="hero-overline hero-enter" style={{ animationDelay: ".06s" }}><span className="hero-availability-dot" aria-hidden="true" /> Open to Summer 2027 internships</p>
          <h1 className="hero-name font-funnel" aria-label="Saurabh Raj Shekhar"><span className="hero-name-line" aria-hidden="true"><span>Saurabh Raj</span></span><span className="hero-name-line" aria-hidden="true"><span>Shekhar<span className="hero-period">.</span></span></span></h1>
          <div className="hero-role hero-enter" style={{ animationDelay: ".22s" }}><TypewriterRoles /></div>
          <p className="hero-description hero-enter" style={{ animationDelay: ".29s" }}>Computer Science and Data Science undergraduate at NSUT Delhi. Building applied AI systems, data-driven tools and full-stack products with a focus on reliability and usable experiences.</p>

          <div className="hero-actions hero-enter" style={{ animationDelay: ".37s" }}>
            <a href="#projects" className="portfolio-button portfolio-button-primary">Explore projects <ArrowDownRight size={17} aria-hidden="true" /></a>
            <a href={CVPDF} download="Saurabh_Raj_Shekhar_Resume.pdf" className="portfolio-button portfolio-button-secondary">Download CV <Download size={16} aria-hidden="true" /></a>
          </div>
          <div className="hero-socials hero-enter" style={{ animationDelay: ".43s" }}>
            {socials.map(({ href, icon: Icon, label }) => (
              <a key={label} href={href} target={label === "Email" ? undefined : "_blank"} rel={label === "Email" ? undefined : "noopener noreferrer"} aria-label={label} title={label} className="hero-social-link"><Icon size={18} aria-hidden="true" /></a>
            ))}
            <a href={profile.echo} target="_blank" rel="noopener noreferrer" className="hero-echo-link">Meet ECHO <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
        </motion.div>

        <motion.div className="hero-portrait" initial={reduced ? false : { opacity: .45, scale: .96, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: .8, ease: [.22, 1, .36, 1] }}>
          <div className="portrait-halo" aria-hidden="true" />
          <img src={YourImg} alt="Saurabh Raj Shekhar" width={1254} height={1254} fetchPriority="high" loading="eager" className="hero-photo" />
          <div className="portrait-caption">
            <span>NSUT · B.Tech CSDS</span><span>2024–2028</span>
          </div>
        </motion.div>
      </div>

      <div className="hero-stats hero-enter" style={{ animationDelay: ".48s" }} aria-label="Portfolio statistics">
        <div className="hero-stat">
          <strong><CountUp target={showcasedProjectCount} duration={.85} /></strong>
          <span>Projects showcased</span>
        </div>
        <a className="hero-stat" href={profile.github} target="_blank" rel="noopener noreferrer">
          <strong><CountUp target={repoCount} suffix={isLive ? "" : "+"} duration={1} /></strong>
          <span>Public GitHub repos <ArrowUpRight size={12} aria-hidden="true" /></span>
        </a>
        <a className="hero-stat" href={profile.codolio} target="_blank" rel="noopener noreferrer">
          <strong><CountUp target={profile.dsaSolved} suffix="+" duration={1.1} /></strong>
          <span>DSA problems <ArrowUpRight size={12} aria-hidden="true" /></span>
        </a>
      </div>
    </section>
  );
};
export default memo(Hero);
