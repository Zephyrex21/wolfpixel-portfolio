import type { IncomingMessage, ServerResponse } from "node:http";
import { randomUUID, createHmac } from "node:crypto";
type VercelRequest = IncomingMessage & { body?: unknown };
type VercelResponse = ServerResponse & { status(code: number): VercelResponse; json(body: unknown): VercelResponse };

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
 * Table-based structure and inline styles keep the notification readable
 * in Gmail, Outlook and on narrow screens. Never interpolate raw visitor input.
 */
function buildEmailHtml(name: string, email: string, message: string, receivedAt: Date): string {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\r\n|\r|\n/g, "<br />");
  const received = escapeHtml(new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
  }).format(receivedAt) + " IST");

  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>New portfolio inquiry</title></head>
<body style="margin:0;padding:0;background:#f4f2ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#171717;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;color:#f4f2ee;">New contact form inquiry from ${safeName}. Reply directly to the visitor.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f2ee;">
    <tr><td align="center" style="padding:28px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border:1px solid #ddd9d1;border-radius:18px;border-collapse:separate;">
        <tr><td style="padding:22px 26px;border-bottom:1px solid #e3e0da;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td width="44" height="44" align="center" valign="middle" style="background:#171717;color:white;border-radius:11px;font-size:16px;font-weight:bold;letter-spacing:-1px;">SR</td>
            <td style="padding-left:13px;"><p style="margin:0;color:#171717;font-size:16px;font-weight:700;">Saurabh Raj Shekhar</p><p style="margin:4px 0 0;color:#615e58;font-size:12px;">Personal portfolio</p></td>
          </tr></table>
        </td></tr>
        <tr><td style="padding:26px 26px 18px;">
          <p style="margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:1.2px;text-transform:uppercase;color:#615e58;">Contact notification</p>
          <h1 style="margin:0;font-size:29px;line-height:1.22;letter-spacing:-0.8px;color:#171717;font-weight:750;">New portfolio inquiry</h1>
          <p style="margin:10px 0 0;font-size:15px;line-height:1.5;color:#615e58;">A visitor has sent you a message through your portfolio.</p>
        </td></tr>
        <tr><td style="padding:0 26px 22px;">
          <h2 style="margin:0 0 10px;font-size:14px;line-height:1.4;color:#171717;font-weight:700;">Contact details</h2>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #e3e0da;border-radius:12px;border-collapse:separate;background:#faf9f7;">
            <tr><td style="padding:14px 15px;border-bottom:1px solid #e3e0da;">
              <p style="margin:0 0 4px;font-size:12px;color:#615e58;">Name</p><p style="margin:0;font-size:15px;font-weight:600;line-height:1.5;overflow-wrap:anywhere;word-break:break-word;">${safeName}</p>
            </td></tr>
            <tr><td style="padding:14px 15px;border-bottom:1px solid #e3e0da;">
              <p style="margin:0 0 4px;font-size:12px;color:#615e58;">Email address</p><a href="mailto:${safeEmail}" style="color:#171717;font-size:15px;line-height:1.5;text-decoration:underline;overflow-wrap:anywhere;word-break:break-word;">${safeEmail}</a>
            </td></tr>
            <tr><td style="padding:14px 15px;">
              <p style="margin:0 0 4px;font-size:12px;color:#615e58;">Received</p><p style="margin:0;font-size:14px;line-height:1.5;">${received}</p>
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:0 26px 24px;">
          <h2 style="margin:0 0 10px;font-size:14px;line-height:1.4;color:#171717;font-weight:700;">Message</h2>
          <div style="border:1px solid #e3e0da;background:#f4f2ee;border-radius:12px;padding:18px 16px;">
            <p style="margin:0;font-size:15px;line-height:1.7;color:#171717;overflow-wrap:anywhere;word-break:break-word;">${safeMessage}</p>
          </div>
        </td></tr>
        <tr><td style="padding:0 26px 26px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#171717" style="border-radius:10px;"><a href="mailto:${safeEmail}" style="display:inline-block;padding:13px 22px;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;">Reply to sender &#8599;</a></td></tr></table>
          <p style="margin:12px 0 0;color:#615e58;font-size:12px;line-height:1.6;">You can also use your email client's Reply action. The reply address was entered by the visitor and is not independently verified.</p>
        </td></tr>
        <tr><td style="padding:18px 26px;border-top:1px solid #e3e0da;">
          <p style="margin:0;color:#615e58;font-size:12px;line-height:1.6;">Automated notification from <a href="https://saurabhraj.is-a.dev/" style="color:#171717;text-decoration:underline;">saurabhraj.is-a.dev</a>.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`.trim();
}

type GuardResult = "ok" | "duplicate" | "limited";
const records = new Map<string, { count: number; expires: number }>();
const reserve = `
if redis.call('EXISTS', KEYS[1]) == 1 then return 'duplicate' end
for i=2,#KEYS do
  if tonumber(redis.call('GET', KEYS[i]) or '0') >= tonumber(ARGV[(i-2)*2+2]) then return 'limited' end
end
redis.call('SET', KEYS[1], '1', 'EX', ARGV[1])
for i=2,#KEYS do
  local n=redis.call('INCR', KEYS[i])
  if n==1 then redis.call('EXPIRE', KEYS[i], ARGV[(i-2)*2+3]) end
end
return 'ok'
`;
export function contactKeys(secret: string, ip: string, email: string, name: string, message: string) {
  const digest = (value: string) => createHmac("sha256", secret).update(value).digest("hex");
  const gmail = email.split("@")[0].split("+")[0].replace(/\./g, "");
  const prefix = "portfolio-contact:v1:";
  return [prefix+"duplicate:"+digest(JSON.stringify([gmail,name,message])),prefix+"ip:"+digest(ip),prefix+"gmail:"+digest(gmail),prefix+"global"];
}
// Duplicate window 10m; 5 per IP/10m; 3 per Gmail/h; 80 total/day.
const args = [600,5,600,3,3600,80,86400];
export async function reserveContact(keys: string[]): Promise<GuardResult> {
  const url=process.env.PORTFOLIO_REDIS_URL?.trim(), token=process.env.PORTFOLIO_REDIS_TOKEN?.trim();
  if (url && token) {
    const endpoint=new URL(url);
    if (endpoint.protocol!=="https:" || !endpoint.hostname.endsWith(".upstash.io")) throw new Error("Invalid Redis endpoint");
    const response=await fetch(endpoint.origin,{method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify(["EVAL",reserve,keys.length,...keys,...args]),signal:AbortSignal.timeout(3000)});
    if (!response.ok) throw new Error("Contact protection unavailable");
    const {result}=await response.json() as {result?:unknown};
    if (result!=="ok" && result!=="duplicate" && result!=="limited") throw new Error("Invalid protection response");
    return result;
  }
  if(url||token) throw new Error("Incomplete contact protection configuration");
  // Bound the warm-instance fallback; not distributed across Vercel instances.
  const now=Date.now();
  for(const [key,value] of records) if(value.expires<=now) records.delete(key);
  if(records.has(keys[0])) return "duplicate";
  if(records.size>=10000) return "limited";
  for(let i=1;i<keys.length;i++) if((records.get(keys[i])?.count??0)>=args[(i-1)*2+1]) return "limited";
  records.set(keys[0],{count:1,expires:now+args[0]*1000});
  for(let i=1;i<keys.length;i++){const old=records.get(keys[i]);records.set(keys[i],{count:(old?.count??0)+1,expires:old?.expires??now+args[(i-1)*2+2]*1000});}
  return "ok";
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  const requestId = randomUUID();
  res.setHeader("X-Request-Id", requestId);
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method-not-allowed" });
  }

  // Reject cross-site browser submissions. Direct clients still require
  // separate durable rate limiting if the public form is enabled.
  const origin = req.headers?.origin;
  if (typeof origin !== "string" || req.headers?.["sec-fetch-site"] === "cross-site") return res.status(403).json({ error: "origin-not-allowed" });
  if (typeof origin === "string") {
    try {
      if (new URL(origin).origin !== `https://${req.headers.host}` && !(req.headers.host?.startsWith("localhost:") && new URL(origin).origin === `http://${req.headers.host}`)) return res.status(403).json({ error: "origin-not-allowed" });
    } catch {
      return res.status(403).json({ error: "origin-not-allowed" });
    }
  }
  const { name, email, message, website } = (req.body ?? {}) as {
    name?: unknown;
    email?: unknown;
    message?: unknown;
    website?: unknown;
  };

  if (website !== undefined && website !== "") return res.status(400).json({ error: "invalid-input" });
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
  const ip = String(req.headers?.["x-vercel-forwarded-for"] ?? req.headers?.["x-forwarded-for"] ?? "unknown").split(",")[0].trim();
  try {
    const guard = await reserveContact(contactKeys(apiKey, ip, visitorEmail, visitorName, message.trim()));
    if (guard === "duplicate") { res.setHeader("Retry-After", "600"); return res.status(409).json({ error: "duplicate-submission" }); }
    if (guard === "limited") { res.setHeader("Retry-After", "600"); return res.status(429).json({ error: "rate-limited" }); }
  } catch {
    console.error("Contact protection unavailable", requestId);
    return res.status(503).json({ error: "protection-unavailable" });
  }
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
        sender: { name: "Saurabh Raj Shekhar", email: fromEmail },
        to: [{ email: toEmail }],
        replyTo: { email: visitorEmail },
        subject: `Portfolio inquiry from ${visitorName}`,
        htmlContent: buildEmailHtml(visitorName, visitorEmail, message.trim(), new Date()),
        tags: ["portfolio-contact"],
      }),
    });

    if (!brevoRes.ok) {
      console.error("Brevo delivery request failed:", requestId, brevoRes.status);
      return res.status(502).json({ error: "send-failed" });
    }

    const result = await brevoRes.json() as { messageId?: unknown };
    if (typeof result.messageId !== "string" || !result.messageId) {
      console.error("Brevo returned no message identifier", requestId);
      return res.status(502).json({ error: "send-failed" });
    }
    return res.status(200).json({ success: true });
  } catch {
    console.error("Contact delivery request failed or timed out", requestId);
    return res.status(504).json({ error: "delivery-uncertain" });
  }
}
