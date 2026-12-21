"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import {
  buildEmail,
  clientIp,
  looksLikeBot,
  parseContact,
  validateContact,
  type ContactErrors,
  type ContactValues,
} from "@/lib/contact";
import { rateLimit } from "@/lib/rateLimit";

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: ContactErrors;
  /** Echoed back on errors so the form can keep what the visitor typed. */
  values?: ContactValues;
  /** Changes on every response so the client can remount the form with `values`. */
  at?: number;
};

const DEFAULT_FROM = "Leeward Interactive <website@leewardinteractive.com>";

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Bots get a fake success so they have nothing to tune against.
  if (looksLikeBot(formData)) return { status: "success" };

  const values = parseContact(formData);
  const fail = (message: string, errors?: ContactErrors): ContactState => ({
    status: "error",
    message,
    errors,
    values,
    at: Date.now(),
  });

  const errors = validateContact(values);
  if (Object.keys(errors).length) return fail("Please check the highlighted fields.", errors);

  const h = await headers();
  if (!rateLimit(clientIp((name) => h.get(name)))) {
    return fail("You've sent a few messages already. Please try again in a little while.");
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("Contact form is missing RESEND_API_KEY or CONTACT_TO_EMAIL");
    return fail("The contact form isn't set up yet. Please try again later.");
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
      to: to.split(",").map((s) => s.trim()).filter(Boolean),
      replyTo: values.email,
      ...buildEmail(values),
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error("Resend failed", err);
    return fail("Something went wrong sending your message. Please try again.");
  }

  return { status: "success", message: "Thanks! Your message is on its way. I'll get back to you soon." };
}
