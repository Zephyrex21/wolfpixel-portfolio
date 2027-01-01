import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronUp, X } from "lucide-react";
import { profile } from "../data/profile";
import "./EchoLauncher.css";

export default function EchoLauncher() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const pinned = useRef(false);

  function dismiss(restoreFocus = false) {
    pinned.current = false;
    setOpen(false);
    if (restoreFocus) trigger.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) dismiss();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) {
        dismiss(root.current?.contains(document.activeElement) ?? false);
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={root} className="echo-launcher" data-open={open}
      onPointerEnter={event => { if (event.pointerType === "mouse" && window.matchMedia("(hover: hover)").matches) setOpen(true); }}
      onPointerLeave={() => { if (!pinned.current && !root.current?.contains(document.activeElement)) setOpen(false); }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) dismiss(); }}>
      <button ref={trigger} type="button" className="echo-trigger" aria-label="Ask ECHO"
        aria-expanded={open} aria-controls={open ? "echo-preview" : undefined}
        onClick={() => { if (pinned.current) dismiss(); else { pinned.current = true; setOpen(true); } }}>
        <span className="echo-brand"><img src="/assets/echo-icon.png" alt="" width={38} height={38} /></span>
        <span className="echo-trigger-label">Ask ECHO</span>
        <ChevronUp className="echo-chevron" size={15} aria-hidden="true" />
      </button>
      {open && <div className="echo-preview" id="echo-preview">
        <div className="echo-preview-heading">
          <img src="/assets/echo-icon.png" alt="" width={40} height={40} />
          <div><strong>Meet ECHO</strong><span>Conversational AI portfolio</span></div>
          <button className="echo-dismiss" type="button" aria-label="Close ECHO preview" onClick={() => dismiss(true)}><X size={17} aria-hidden="true" /></button>
        </div>
        <p>Explore Saurabh's projects, skills, experience and technical decisions through an evidence-grounded AI conversation.</p>
        <div className="echo-suggestions" role="group" aria-label="Example questions">
          <span>What has Saurabh built?</span>
          <span>How does he approach AI engineering?</span>
        </div>
        <a className="echo-open" href={profile.echo} target="_blank" rel="noopener noreferrer" onClick={() => dismiss()}>
          Start a conversation <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>}
    </div>
  );
}
