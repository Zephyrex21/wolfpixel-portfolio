import React, { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

interface CountUpProps {
  target: number;
  suffix?: string;
  duration?: number; // seconds
  startRatio?: number;
  enabled?: boolean;
}

/**
 * Counts up once the number is in view and its optional scroll gate is enabled.
 * Uses a plain rAF loop with an ease-out cubic curve rather than a
 * spring, since a monotonically-increasing counter reads better
 * without overshoot/bounce.
 */
const CountUp: React.FC<CountUpProps> = ({
  target,
  suffix = "",
  duration = 2.6,
  startRatio = .65,
  enabled = true,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { amount: 0.6 });
  const reduced = useReducedMotion();
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (!enabled || !isInView || started) return;
    const box = ref.current?.getBoundingClientRect();
    // A fast scroll can move the stat offscreen before the intersection callback updates.
    if (box && box.bottom > 0 && box.top < window.innerHeight) setStarted(true);
  }, [enabled, isInView, started]);
  const active = started && !reduced;
  const initialDisplay = Math.floor(target * startRatio);
  const [display, setDisplay] = useState(initialDisplay);

  // Start a new interpolation when live data changes rather than freezing
  // on the initial fallback value. Keep the latest displayed value in a ref.
  const displayedRef = useRef(initialDisplay);

  useEffect(() => {
    if (!active) return;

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
  }, [active, duration, target]);

  return (
    <span ref={ref} data-count-started={started} data-counting={active && display !== target} data-count-target={target}><span className="sr-only">{target}{suffix}</span><span aria-hidden="true">{reduced ? target : display}{suffix}</span></span>
  );
};

export default CountUp;
