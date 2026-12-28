import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const ROLES = ["Applied AI Developer", "Data Science Undergraduate", "Full-Stack Developer", "Agentic Systems Builder"];

export default function TypewriterRoles() {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setIndex(i => (i + 1) % ROLES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [reduced]);

  return (
    <>
      <span className="sr-only">Applied AI and full-stack developer</span>
      <span aria-hidden="true" className="role-rotation">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={reduced ? 0 : index}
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
