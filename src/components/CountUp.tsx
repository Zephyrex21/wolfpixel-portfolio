import React, { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

interface CountUpProps {
  target: number;
  suffix?: string;
  duration?: number; // seconds
  startRatio?: number;
  trigger?: "viewport" | "hover";
  hovered?: boolean;
}

/**
 * Counts up on viewport entry or, when explicitly configured, on hover while visible.
 * Uses a plain rAF loop with an ease-out cubic curve rather than a
 * spring, since a monotonically-increasing counter reads better
 * without overshoot/bounce.
 */
const CountUp: React.FC<CountUpProps> = ({
  target,
  suffix = "",
  duration = 2.6,
  startRatio = .65,
  trigger = "viewport",
  hovered = false,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: trigger === "viewport", amount: 0.6 });
  const reduced = useReducedMotion();
  const active = isInView && !reduced && (trigger === "viewport" || hovered);
  const initialDisplay = trigger === "hover" ? target : Math.floor(target * startRatio);
  const [display, setDisplay] = useState(initialDisplay);

  // Start a new interpolation when live data changes rather than freezing
  // on the initial fallback value. Keep the latest displayed value in a ref.
  const displayedRef = useRef(initialDisplay);

  useEffect(() => {
    if (!active) {
      if (trigger === "hover") { displayedRef.current = target; setDisplay(target); }
      return;
    }

    let start: number | null = null;
    let raf: number;
    const initialValue = trigger === "hover" ? Math.floor(target * startRatio) : displayedRef.current;
    if (trigger === "hover") { displayedRef.current = initialValue; setDisplay(initialValue); }
    const finalTarget = target;

    const step = (ts: number) => {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / (duration * 1000), 1);
      // Gentle ease-out (quadratic, not cubic) — keeps the count
      // visually ticking through the whole duration instead of
      // front-loading most of the motion in the first few frames.
      const eased = 1 - Math.pow(1 - progress, 1.8);
      const value = Math.round(initialValue + eased * (finalTarget - initialValue));
      displayedRef.current = value;
      setDisplay(value);
      if (progress < 1) raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active, duration, target, trigger, startRatio]);

  return (
    <span ref={ref} data-count-started={trigger === "hover" ? active : isInView} data-counting={active && display !== target} data-count-target={target}><span className="sr-only">{target}{suffix}</span><span aria-hidden="true">{reduced || (trigger === "hover" && !active) ? target : display}{suffix}</span></span>
  );
};

export default CountUp;
