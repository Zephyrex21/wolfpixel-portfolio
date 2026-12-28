import React, { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

interface CountUpProps {
  target: number;
  suffix?: string;
  duration?: number; // seconds
}

/**
 * Counts up from 0 to `target` once the element scrolls into view.
 * Uses a plain rAF loop with an ease-out cubic curve rather than a
 * spring, since a monotonically-increasing counter reads better
 * without overshoot/bounce.
 */
const CountUp: React.FC<CountUpProps> = ({
  target,
  suffix = "",
  duration = 2.6,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.6 });
  const [display, setDisplay] = useState(0);

  // Start a new interpolation when live data changes rather than freezing
  // on the initial fallback value. Keep the latest displayed value in a ref.
  const displayedRef = useRef(0);

  useEffect(() => {
    if (!isInView) return;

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
  }, [isInView, duration, target]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
};

export default CountUp;
