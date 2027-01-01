import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";

const ROLES = ["Applied AI Developer", "Data Science Undergraduate", "Full-Stack Developer", "Agentic Systems Builder", "AI & ML Developer", "Open-Source Contributor", "Backend & API Developer", "Developer Tools Builder", "Data-Driven Product Builder"];

export default function TypewriterRoles() {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  useEffect(() => {
    if (reduced || !inView) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setIndex(i => (i + 1) % ROLES.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [reduced, inView]);

  return (
    <>
      <span className="sr-only">Applied AI and full-stack developer</span>
      <span ref={ref} aria-hidden="true" className="role-rotation">
        {ROLES.map(role => <span className="role-rotation-size" key={role}>{role}</span>)}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span className="role-rotation-current" key={reduced ? 0 : index}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: .25 }}
          >{ROLES[reduced ? 0 : index]}</motion.span>
        </AnimatePresence>
      </span>
    </>
  );
}
