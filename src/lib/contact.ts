/** Pure helpers for the contact form. Kept free of Next.js imports so they are easy to test. */

export type ContactValues = { name: string; email: string; company: string; message: string };
export type ContactErrors = Partial<Record<"name" | "email" | "message", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Submissions faster than this after the form mounted are treated as bots. */
export const MIN_FILL_MS = 3000;

function field(formData: FormData, key: string, max: number, singleLine = true) {
  let value = String(formData.get(key) ?? "");
  // Single-line fields end up in the email subject, so never let line breaks through.
  if (singleLine) value = value.replace(/[\r\n\t]+/g, " ");
  return value.trim().slice(0, max);
}

export function parseContact(formData: FormData): ContactValues {
  return {
    name: field(formData, "name", 120),
    email: field(formData, "email", 200),
    company: field(formData, "company", 160),
    message: field(formData, "message", 5000, false),
  };
}

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  if (!values.name) errors.name = "Please add your name.";
  if (!EMAIL_RE.test(values.email)) errors.email = "That email doesn't look right.";
  if (values.message.length < 10) errors.message = "Tell me a little more about your idea.";
  return errors;
}

/** True when the hidden honeypot is filled or the form came back implausibly fast. */
export function looksLikeBot(formData: FormData, now = Date.now()): boolean {
  if (String(formData.get("website") ?? "").trim()) return true;
  const startedAt = Number(formData.get("startedAt"));
  return !Number.isFinite(startedAt) || now - startedAt < MIN_FILL_MS;
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function buildEmail({ name, email, company, message }: ContactValues) {
  const subject = `New inquiry from ${name}${company ? ` (${company})` : ""}`;
  const text = [`Name: ${name}`, `Email: ${email}`, ...(company ? [`Company: ${company}`] : []), "", message].join("\n");
  const html = `<p><strong>Name:</strong> ${escapeHtml(name)}<br/><strong>Email:</strong> ${escapeHtml(email)}${
    company ? `<br/><strong>Company:</strong> ${escapeHtml(company)}` : ""
  }</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`;
  return { subject, text, html };
}

/** First hop of x-forwarded-for (set by the host), falling back to x-real-ip. */
export function clientIp(get: (name: string) => string | null): string {
  return get("x-forwarded-for")?.split(",")[0]?.trim() || get("x-real-ip") || "unknown";
}
