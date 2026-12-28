import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";

const ROLES = ["Applied AI Developer", "Data Science Undergraduate", "Full-Stack Developer", "Agentic Systems Builder"];

export default function TypewriterRoles() {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (reduced || !inView || paused) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setIndex(i => (i + 1) % ROLES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [reduced, inView, paused]);

  return (
    <>
      <span className="sr-only">Applied AI and full-stack developer</span>
      <span ref={ref} aria-hidden="true" className="role-rotation">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={reduced ? 0 : index}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: .25 }}
          >{ROLES[reduced ? 0 : index]}</motion.span>
        </AnimatePresence>
      </span>
      {!reduced && <button type="button" className="role-pause" aria-label={paused ? "Resume rotating role" : "Pause rotating role"} title={paused ? "Resume role animation" : "Pause role animation"} onClick={() => setPaused(p => !p)}>{paused ? "▶" : "Ⅱ"}</button>}
    </>
  );
}
