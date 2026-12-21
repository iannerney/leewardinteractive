"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import { rateLimit } from "@/lib/rateLimit";

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<"name" | "email" | "message", string>>;
  /** Echoed back on errors so the form can keep what the visitor typed. */
  values?: { name: string; email: string; company: string; message: string };
  /** Changes on every response so the client can remount the form with `values`. */
  at?: number;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_FILL_MS = 3000;

function field(formData: FormData, key: string, max: number) {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: real people never see or fill this field.
  if (field(formData, "website", 200)) return { status: "success" };

  // Bots tend to submit instantly.
  const startedAt = Number(formData.get("startedAt"));
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS) return { status: "success" };

  const name = field(formData, "name", 120);
  const email = field(formData, "email", 200);
  const company = field(formData, "company", 160);
  const message = field(formData, "message", 5000);

  const errors: ContactState["errors"] = {};
  if (!name) errors.name = "Please add your name.";
  if (!EMAIL_RE.test(email)) errors.email = "That email doesn't look right.";
  if (message.length < 10) errors.message = "Tell me a little more about your idea.";
  const values = { name, email, company, message };
  const fail = (msg: string, errs?: ContactState["errors"]): ContactState => ({
    status: "error",
    message: msg,
    errors: errs,
    values,
    at: Date.now(),
  });

  if (Object.keys(errors).length) return fail("Please check the highlighted fields.", errors);

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (!rateLimit(ip)) {
    return fail("You've sent a few messages already. Please try again in a little while.");
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL ?? "Leeward Interactive <website@leewardinteractive.com>";
  if (!apiKey || !to) {
    console.error("Contact form is missing RESEND_API_KEY or CONTACT_TO_EMAIL");
    return fail("The contact form isn't set up yet. Please try again later.");
  }

  const text = [`Name: ${name}`, `Email: ${email}`, ...(company ? [`Company: ${company}`] : []), "", message].join("\n");
  const html = `<p><strong>Name:</strong> ${escapeHtml(name)}<br/><strong>Email:</strong> ${escapeHtml(email)}${
    company ? `<br/><strong>Company:</strong> ${escapeHtml(company)}` : ""
  }</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`;

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: to.split(",").map((s) => s.trim()),
      replyTo: email,
      subject: `New inquiry from ${name}${company ? ` (${company})` : ""}`,
      text,
      html,
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error("Resend failed", err);
    return fail("Something went wrong sending your message. Please try again.");
  }

  return { status: "success", message: "Thanks! Your message is on its way. I'll get back to you soon." };
}
