import { useRef } from "react";
import { useInView, useReducedMotion } from "framer-motion";

// Decorative command sequence, not live build or deployment status.
const lines = [
  { prompt: "$", text: "npm run build" },
  { prompt: "✓", text: "build completed" },
  { prompt: "$", text: "git push origin main" },
  { prompt: "✓", text: "checks passed" },
];

export default function ToolkitIllustration() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduced = useReducedMotion();
  return (
    <div ref={ref} className="terminal-illustration relative w-full h-full flex items-center justify-center select-none" data-terminal-running={inView && !reduced} aria-hidden="true">
      <div className="terminal-drift absolute -top-2 right-6 w-16 h-16 rounded-2xl border border-background/15" />
      <div className="terminal-drift absolute bottom-4 left-2 w-10 h-10 rounded-full border border-background/15" />
      <div className="terminal-drift absolute top-1/2 -left-3 w-6 h-6 border border-background/15" />
      <div className="terminal-window">
        <div className="terminal-chrome"><i/><i/><i/><span className="terminal-status"/></div>
        <div className="terminal-session">
          {lines.map((line, index) => <div key={line.text} className={`terminal-line terminal-line-${index+1}`} data-result={line.prompt === "✓"}>
            <span className="terminal-prompt">{line.prompt}</span><span>{line.text}</span>
          </div>)}
          <span className="terminal-cursor"/>
        </div>
      </div>
    </div>
  );
}
