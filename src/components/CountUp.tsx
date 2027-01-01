import React, { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

interface CountUpProps {
  target: number;
  suffix?: string;
  duration?: number; // seconds
  startRatio?: number;
}

/**
 * Counts up from a nearby value to `target` once the element scrolls into view.
 * Uses a plain rAF loop with an ease-out cubic curve rather than a
 * spring, since a monotonically-increasing counter reads better
 * without overshoot/bounce.
 */
const CountUp: React.FC<CountUpProps> = ({
  target,
  suffix = "",
  duration = 2.6,
  startRatio = .65,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(() => Math.floor(target * startRatio));

  // Start a new interpolation when live data changes rather than freezing
  // on the initial fallback value. Keep the latest displayed value in a ref.
  const displayedRef = useRef(Math.floor(target * startRatio));

  useEffect(() => {
    if (!isInView || reduced) return;

    let start: number | null = null;
    let raf: number;
    const initialValue = displayedRef.current;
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
  }, [isInView, duration, target, reduced]);

  return (
    <span ref={ref} data-count-started={isInView} data-counting={isInView && !reduced && display !== target} data-count-target={target}><span className="sr-only">{target}{suffix}</span><span aria-hidden="true">{reduced ? target : display}{suffix}</span></span>
  );
};

export default CountUp;
