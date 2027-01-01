import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";
import { profile } from "../../data/profile";
import { fadeUp } from "../../utils/animations";
import { requestSignal } from "../../utils/requestSignal";
import { isGmailAddress } from "../../utils/contactEmail";

type Status = "idle" | "sending" | "success" | "error" | "not-configured" | "limited" | "duplicate" | "uncertain";

const ContactForm: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const submitting = useRef(false);
  const [attempted, setAttempted] = useState(false);

  const isValidEmail = isGmailAddress(email);
  const errors = {
    name: name.trim().length < 2 ? "Enter at least 2 characters." : "",
    email: !isValidEmail ? "Use a valid @gmail.com address." : "",
    message: message.trim().length < 8 ? "Enter at least 8 characters." : "",
  };
  const canSubmit = !Object.values(errors).some(Boolean) && status !== "sending";
  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent("Portfolio inquiry")}&body=${encodeURIComponent([name, email, message].filter(Boolean).join("\n\n"))}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting.current) return;
    setAttempted(true);
    if (!canSubmit) {
      const key = (["name", "email", "message"] as const).find(field => errors[field]);
      if (key) document.getElementById("cf-" + key)?.focus();
      return;
    }

    submitting.current = true;
    setStatus("sending");
    const request = requestSignal(18000);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim(), website }),
        signal: request.signal,
      });

      if (res.status === 429) { setStatus("limited"); return; }
      if (res.status === 409) { setStatus("duplicate"); return; }
      if (res.status === 504) { setStatus("uncertain"); return; }
      if (res.status === 503) {
        setStatus("not-configured");
        return;
      }
      if (!res.ok) {
        setStatus("error");
        return;
      }

      const data = await res.json();
      if (data?.success !== true) { setStatus("uncertain"); return; }
      setStatus("success");
      setAttempted(false);
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("uncertain");
    } finally {
      request.dispose();
      submitting.current = false;
    }
  };

  if (status === "success") {
    return (
      <motion.div
        role="status"
        aria-live="polite"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-start gap-4 rounded-2xl border border-background/20 bg-background/[0.06] p-6 sm:p-8 text-background"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-background/10"><CheckCircle2 size={25} aria-hidden="true" /></div>
        <div>
          <p className="font-semibold text-xl">Message submitted.</p>
          <p className="mt-2 text-sm text-background/70 max-w-md leading-relaxed">Thanks for reaching out to Saurabh Raj Shekhar. Your inquiry has been submitted.</p>
        </div>
        <button
          onClick={() => setStatus("idle")}
          className="mt-1 rounded-full border border-background/30 px-5 py-2.5 text-sm font-medium text-background hover:bg-background/10 transition-colors cursor-pointer"
        >
          Send another message
        </button>
      </motion.div>
    );
  }

  return (
    <motion.form
      variants={fadeUp}
      onSubmit={handleSubmit}
      className="space-y-4"
      noValidate
    >
      <div hidden aria-hidden="true"><label htmlFor="cf-website">Leave blank</label><input id="cf-website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={e => setWebsite(e.target.value)} /></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cf-name" className="contact-field-label">
            Your name
          </label>
          <input
            id="cf-name"
            readOnly={status === "sending"}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            autoComplete="name"
            required maxLength={200}
            aria-invalid={attempted && !!errors.name}
            aria-describedby={attempted && errors.name ? "cf-name-error" : undefined}
            className="w-full rounded-xl border border-background/25 bg-transparent px-4 py-3 text-sm text-background placeholder:text-background/80 outline-none focus:border-background/60 transition-colors"
          />
          {attempted && errors.name && <p id="cf-name-error" className="contact-field-error">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="cf-email" className="contact-field-label">
            Your Gmail address
          </label>
          <input
            id="cf-email"
            readOnly={status === "sending"}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@gmail.com"
            autoComplete="email"
            required maxLength={254}
            aria-invalid={attempted && !!errors.email}
            aria-describedby={attempted && errors.email ? "cf-email-error" : undefined}
            className="w-full rounded-xl border border-background/25 bg-transparent px-4 py-3 text-sm text-background placeholder:text-background/80 outline-none focus:border-background/60 transition-colors"
          />
          {attempted && errors.email && <p id="cf-email-error" className="contact-field-error">{errors.email}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="cf-message" className="contact-field-label">
          Message
        </label>
        <textarea
          id="cf-message"
            readOnly={status === "sending"}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What would you like to talk about?"
          rows={4}
          required maxLength={5000}
          aria-invalid={attempted && !!errors.message}
          aria-describedby={attempted && errors.message ? "cf-message-error" : undefined}
          className="w-full resize-none rounded-xl border border-background/25 bg-transparent px-4 py-3 text-sm text-background placeholder:text-background/80 outline-none focus:border-background/60 transition-colors"
        />
        {attempted && errors.message && <p id="cf-message-error" className="contact-field-error">{errors.message}</p>}
      </div>

      {(["error", "not-configured", "limited", "duplicate", "uncertain"].includes(status)) && (
        <div
          role="alert"
          aria-live="assertive"
          className="flex items-start gap-2 text-xs text-background/70"
        >
          <AlertCircle size={14} className="shrink-0 mt-0.5" />
          <span>
            {status === "limited" ? "Too many messages. Please wait before trying again or use an email draft."
              : status === "duplicate" ? "This message was recently submitted. Please wait before retrying."
              : status === "uncertain" ? "Delivery could not be confirmed. Please wait before retrying to avoid a duplicate."
              : status === "not-configured"
              ? "Direct delivery is unavailable. You can open an email draft instead."
              : "Your message could not be delivered. Try again or open an email draft."}
          </span>
        </div>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        aria-busy={status === "sending"}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-background text-foreground px-6 py-3 text-sm font-medium transition-all hover:scale-[1.02] disabled:opacity-40 disabled:hover:scale-100 disabled:cursor-not-allowed cursor-pointer"
      >
        {status === "sending" ? "Sending..." : "Send message"}
        <Send size={15} />
      </button>
      {isValidEmail && (["error", "not-configured", "limited", "duplicate", "uncertain"].includes(status)) && <a className="contact-email-draft" href={mailto}>Open email draft instead</a>}
    </motion.form>
  );
};

export default ContactForm;
