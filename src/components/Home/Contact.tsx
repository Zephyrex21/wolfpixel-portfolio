import { memo, useRef } from "react";
import { Mail, Linkedin, Github, Code2, ArrowUpRight } from "lucide-react";
import React from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { staggerContainer, fadeUp, hoverScale } from "../../utils/animations";
import { useGithubStats } from "../../utils/useGithubStats";
import { profile } from "../../data/profile";
import ContactForm from "./ContactForm";
import SplitText from "../SplitText";

/* =======================
   COMPONENT
   ======================= */

const Contact: React.FC = () => {
  const { repoCount } = useGithubStats();
  const contactRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: contactRef, offset: ["start end", "start 35%"] });
  const panelY = useTransform(scrollYProgress, [0,1], [42,0]);
  const panelScale = useTransform(scrollYProgress, [0,1], [.97,1]);
  const contentY = useTransform(scrollYProgress, [0,1], [28,0]);

  const socialLinks = [
    {
      platform: "Email",
      handle: "shekharsaurabhraj@gmail.com",
      action: "Fastest reply",
      icon: <Mail strokeWidth={1.5} className="w-6 h-6" />,
      href: "mailto:shekharsaurabhraj@gmail.com",
      isPrimary: true,
    },
    {
      platform: "LinkedIn",
      handle: "Professional profile",
      action: "Connect",
      icon: <Linkedin strokeWidth={1.5} className="w-6 h-6" />,
      href: profile.linkedin,
      isPrimary: false,
    },
    {
      platform: "GitHub",
      handle: `${repoCount}+ public repositories`,
      action: "Browse",
      icon: <Github strokeWidth={1.5} className="w-6 h-6" />,
      href: "https://github.com/Zephyrex21",
      isPrimary: false,
    },
    {
      platform: "Codolio",
      handle: `${profile.dsaSolved}+ problems solved`,
      action: "View profile",
      icon: <Code2 strokeWidth={1.5} className="w-6 h-6" />,
      href: "https://codolio.com/profile/Zephyrex21",
      isPrimary: false,
    },
  ];

  return (
    <section
      ref={contactRef}
      id="contact"
      className="scroll-mt-14 py-8 lg:py-16 sm:px-2 relative z-20"
    >
      <motion.div className="contact-parallax-panel bg-foreground text-background rounded-2xl px-6 py-8 sm:py-10 sm:px-10 md:py-14" style={reduced ? undefined : {y:panelY,scale:panelScale}}>
        <motion.div className="contact-parallax-content mx-auto max-w-7xl" style={reduced ? undefined : {y:contentY}}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-22 items-start opacity-100">
          {/* ================= LEFT — EDITORIAL ================= */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.35 }}
          >
            <h2 className="font-funnel max-w-xl text-[clamp(2.6rem,6vw,5rem)]
                       font-black leading-[1] tracking-tight">
              <SplitText as="span" className="block">Let's build</SplitText>
              <SplitText as="span" className="block">something</SplitText>
              <SplitText as="span" className="mt-2 block font-light text-background/70">
                worth shipping
              </SplitText>
            </h2>

            <motion.p
              variants={fadeUp}
              className="mt-10 max-w-lg text-lg sm:text-xl text-background/80 leading-relaxed"
            >
              I’m exploring AI/ML, Data Science and software engineering internships, and welcome thoughtful conversations about engineering projects and collaboration.
            </motion.p>

            <motion.p
              variants={fadeUp}
              className="mt-6 text-base tracking-wide text-background/80"
            >
              Open to Summer 2027 internship opportunities.
            </motion.p>
          </motion.div>

          {/* ================= RIGHT — SOCIAL CARDS ================= */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className="relative"
          >
            {/* Depth outline */}
            <div
              className="absolute inset-0 -translate-x-4 -translate-y-4
                          rounded-3xl border border-border/40 hidden sm:block"
            />

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="relative rounded-3xl sm:border border-border
                       sm:p-8 lg:p-10 space-y-4 bg-foreground flex flex-col justify-center h-full"
            >
              {socialLinks.map((link) => (
                <motion.a
                  key={link.platform}
                  href={link.href}
                  target={link.platform === "Email" ? "_self" : "_blank"}
                  rel="noopener noreferrer"
                  variants={fadeUp}
                  whileHover={hoverScale}
                  whileTap={{ scale: 0.98 }}
                  className="group relative flex items-center justify-between
                           w-full rounded-2xl border border-border/50 px-6 py-5
                           bg-transparent text-background transition-colors duration-300
                           hover:bg-background/10 hover:border-background/40 cursor-pointer"
                >
                  <div className="flex items-center gap-5">
                    <span className="p-2 rounded-full border border-border/20 group-hover:border-background/40 transition-colors">
                      {link.icon}
                    </span>
                    <div>
                      <h3 className="text-lg font-bold leading-tight">
                        {link.platform}
                      </h3>
                      <p className="text-sm opacity-80 font-light group-hover:opacity-100">
                        {link.handle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {link.isPrimary && (
                      <span
                        className="hidden sm:flex px-3 py-1 text-[10px] uppercase tracking-wider
                                     font-bold rounded-full bg-background text-foreground
                                     transition-colors"
                      >
                        {link.action}
                      </span>
                    )}
                    <ArrowUpRight className="w-5 h-5 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                  </div>

                  {/* Mobile Pulse for Primary */}
                  {link.isPrimary && (
                    <span className="absolute top-3 right-3 flex h-2 w-2 sm:hidden">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                    </span>
                  )}
                </motion.a>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* ================= CONTACT FORM ================= */}
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          variants={staggerContainer}
          className="mt-14 lg:mt-20 pt-10 border-t border-background/15 max-w-2xl"
        >
          <motion.p
            variants={fadeUp}
            className="text-xs tracking-widest uppercase text-background/80 mb-6"
          >
            Or send a message directly
          </motion.p>
          <ContactForm />
        </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default memo(Contact);
