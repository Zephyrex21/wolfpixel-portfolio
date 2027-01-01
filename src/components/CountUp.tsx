import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

interface CountUpProps {
  target: number;
  suffix?: string;
  duration?: number;
  startRatio?: number;
  enabled?: boolean;
}

// Keep the same one-shot scroll-triggered easing, but update just the
// visual numeral instead of re-rendering a React component every frame.
const CountUp: React.FC<CountUpProps> = ({
  target, suffix = "", duration = 2.6, startRatio = .65, enabled = true,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const numeral = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { amount: 0.6 });
  const reduced = useReducedMotion();
  const [started, setStarted] = useState(false);
  // The observer must still track actual visibility until the scroll gate
  // opens, even if the numeral was visible in the initial hero viewport.
  useEffect(() => {
    if (!enabled || !isInView || started) return;
    const box = ref.current?.getBoundingClientRect();
    if (box && box.bottom > 0 && box.top < window.innerHeight) setStarted(true);
  }, [enabled, isInView, started]);
  const initialDisplay = Math.floor(target * startRatio);
  const displayedRef = useRef(initialDisplay);
  const initialText = useRef(initialDisplay);
  useLayoutEffect(() => {
    const root = ref.current, valueNode = numeral.current;
    if (!root || !valueNode) return;
    const write = (value: number) => {
      displayedRef.current = value;
      const text = value + suffix;
      if (valueNode.textContent !== text) valueNode.textContent = text;
    };
    if (reduced) {
      write(target);
      root.dataset.counting = "false";
      return;
    }
    if (!started) { write(displayedRef.current); return; }
    const initialValue = displayedRef.current;
    if (initialValue === target || duration <= 0) {
      write(target);
      root.dataset.counting = "false";
      return;
    }
    let start: number | null = null;
    let raf = 0;
    root.dataset.counting = "true";
    const step = (ts: number) => {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - progress, 1.8);
      write(Math.round(initialValue + eased * (target - initialValue)));
      if (progress < 1) raf = requestAnimationFrame(step);
      else root.dataset.counting = "false";
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); root.dataset.counting = "false"; };
  }, [started, reduced, target, duration, suffix]);

  return <span ref={ref} data-count-started={started} data-counting="false" data-count-target={target}><span className="sr-only">{target}{suffix}</span><span ref={numeral} aria-hidden="true">{initialText.current}{suffix}</span></span>;
};

export default CountUp;
