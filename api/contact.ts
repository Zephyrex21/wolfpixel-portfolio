import type { VercelRequest, VercelResponse } from "@vercel/node";

// Keep the Vercel entrypoint self-contained: the runtime transpiler may
// exclude frontend TS files. Tests exercise the same address matrix in both.
export function isGmailAddress(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 254) return false;
  // Match the entire address, not a suffix or substring. Gmail aliases remain valid.
  const address = value.trim();
  return /^[a-z0-9]+(?:\.[a-z0-9]+)*(?:\+[a-z0-9._+-]+)?@gmail\.com$/i.test(address);
}

/** Server-only Brevo transactional email. See README and .env.example for setup. */

/**
 * Name/email/message are all attacker-controlled (anyone can POST to
 * this endpoint directly, not just the form) and get interpolated
 * straight into an HTML string below — without escaping, a message
 * containing `<img src=x onerror=...>` or similar would execute inside
 * the email client that opens it. This is the actual security boundary,
 * not just a formatting nicety.
 */
function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Inline-styled on purpose — email clients (Gmail included) strip or
 * unreliably support <style> blocks, so every rule has to travel with
 * its element to render consistently. Kept deliberately close to the
 * portfolio's own look: plain black/white, thin borders, no color.
 */
function buildEmailHtml(name: string, email: string, message: string): string {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

  return `
<div style="background:#f6f5f2;padding:40px 20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e3e1dc;border-radius:16px;overflow:hidden;">
    <div style="padding:28px 32px;border-bottom:1px solid #e3e1dc;">
      <p style="margin:0;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#8a8780;">
        Portfolio Contact Form
      </p>
      <h1 style="margin:8px 0 0;font-size:22px;font-weight:800;color:#141414;">
        New message from ${safeName}
      </h1>
    </div>

    <div style="padding:24px 32px 8px;">
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
        <tr>
          <td style="padding:4px 0;font-size:12px;color:#8a8780;width:70px;">From</td>
          <td style="padding:4px 0;font-size:14px;color:#141414;font-weight:600;">${safeName}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;font-size:12px;color:#8a8780;">Email</td>
          <td style="padding:4px 0;font-size:14px;">
            <a href="mailto:${safeEmail}" style="color:#141414;text-decoration:underline;">${safeEmail}</a>
          </td>
        </tr>
      </table>

      <div style="background:#f6f5f2;border:1px solid #e3e1dc;border-radius:12px;padding:18px 20px;margin-bottom:24px;">
        <p style="margin:0;font-size:14px;line-height:1.7;color:#141414;white-space:pre-wrap;">${safeMessage}</p>
      </div>

      <a href="mailto:${safeEmail}" style="display:inline-block;background:#141414;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;padding:11px 22px;border-radius:999px;">
        Reply to ${safeName}
      </a>
    </div>

    <div style="padding:16px 32px;border-top:1px solid #e3e1dc;">
      <p style="margin:0;font-size:11px;color:#a5a29b;">
        Sent via your WolfPixel contact form. Reply-to is the visitor-supplied Gmail address (${safeEmail}).
      </p>
    </div>
  </div>
</div>
`.trim();
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method-not-allowed" });
  }

  // Reject cross-site browser submissions. Direct clients still require
  // separate durable rate limiting if the public form is enabled.
  const origin = req.headers?.origin;
  if (typeof origin === "string") {
    try {
      if (new URL(origin).host !== req.headers.host) return res.status(403).json({ error: "origin-not-allowed" });
    } catch {
      return res.status(403).json({ error: "origin-not-allowed" });
    }
  }
  const { name, email, message } = (req.body ?? {}) as {
    name?: unknown;
    email?: unknown;
    message?: unknown;
  };

  // Server-side validation — the client's own checks are just UX, this
  // is the real gate, since anyone can POST to this endpoint directly.
  if (!isGmailAddress(email)) return res.status(400).json({ error: "gmail-required" });

  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.length > 200 ||
    /[\r\n]/.test(name) ||
    typeof message !== "string" ||
    message.trim().length < 8 ||
    message.length > 5000
  ) {
    return res.status(400).json({ error: "invalid-input" });
  }

  const apiKey = process.env.BREVO_API_KEY?.trim();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim();
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim();
  const addressPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
  if (!apiKey || !toEmail || !fromEmail || !addressPattern.test(toEmail) || !addressPattern.test(fromEmail)) {
    return res.status(503).json({ error: "not-configured" });
  }

  const visitorEmail = email.trim().toLowerCase();
  const visitorName = name.trim();
  try {
    const brevoRes = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        sender: { name: "WolfPixel · Portfolio", email: fromEmail },
        to: [{ email: toEmail }],
        replyTo: { email: visitorEmail },
        subject: `New portfolio message from ${visitorName}`,
        htmlContent: buildEmailHtml(visitorName, visitorEmail, message.trim()),
        tags: ["wolfpixel-contact"],
      }),
    });

    if (!brevoRes.ok) {
      console.error("Brevo delivery request failed:", brevoRes.status);
      return res.status(502).json({ error: "send-failed" });
    }

    const result = await brevoRes.json() as { messageId?: unknown };
    if (typeof result.messageId !== "string" || !result.messageId) {
      console.error("Brevo returned no message identifier");
      return res.status(502).json({ error: "send-failed" });
    }
    return res.status(200).json({ success: true });
  } catch {
    console.error("Contact delivery request failed or timed out");
    return res.status(500).json({ error: "server-error" });
  }
}
