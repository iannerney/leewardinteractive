import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimit } from "@/lib/rateLimit";

const send = vi.fn();
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }),
}));

import { sendContact, type ContactState } from "./actions";

const idle: ContactState = { status: "idle" };

function form(overrides: Record<string, string> = {}) {
  const fd = new FormData();
  const values = {
    name: "Ada Lovelace",
    email: "ada@example.com",
    company: "Analytical Engines",
    message: "I have an idea for an app.",
    website: "",
    startedAt: String(Date.now() - 10_000),
    ...overrides,
  };
  for (const [k, v] of Object.entries(values)) fd.set(k, v);
  return fd;
}

describe("sendContact", () => {
  beforeEach(() => {
    resetRateLimit();
    send.mockReset();
    send.mockResolvedValue({ data: { id: "email_1" }, error: null });
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("CONTACT_TO_EMAIL", "inbox@example.com, second@example.com");
    vi.stubEnv("CONTACT_FROM_EMAIL", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("sends the email with the visitor as reply-to", async () => {
    const result = await sendContact(idle, form());
    expect(result.status).toBe("success");
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][0]).toMatchObject({
      from: "Leeward Interactive <website@leewardinteractive.com>",
      to: ["inbox@example.com", "second@example.com"],
      replyTo: "ada@example.com",
      subject: "New inquiry from Ada Lovelace (Analytical Engines)",
    });
  });

  it("honours CONTACT_FROM_EMAIL", async () => {
    vi.stubEnv("CONTACT_FROM_EMAIL", "Site <hi@example.com>");
    await sendContact(idle, form());
    expect(send.mock.calls[0][0].from).toBe("Site <hi@example.com>");
  });

  it("returns field errors and the typed values without sending", async () => {
    const result = await sendContact(idle, form({ email: "nope", message: "hi" }));
    expect(result.status).toBe("error");
    expect(result.errors).toHaveProperty("email");
    expect(result.errors).toHaveProperty("message");
    expect(result.values?.name).toBe("Ada Lovelace");
    expect(send).not.toHaveBeenCalled();
  });

  it("fakes success for a filled honeypot", async () => {
    const result = await sendContact(idle, form({ website: "http://spam.example" }));
    expect(result.status).toBe("success");
    expect(send).not.toHaveBeenCalled();
  });

  it("fakes success for an instant submission", async () => {
    const result = await sendContact(idle, form({ startedAt: String(Date.now()) }));
    expect(result.status).toBe("success");
    expect(send).not.toHaveBeenCalled();
  });

  it("rate limits repeat senders from one IP", async () => {
    for (let i = 0; i < 5; i++) expect((await sendContact(idle, form())).status).toBe("success");
    const blocked = await sendContact(idle, form());
    expect(blocked.status).toBe("error");
    expect(blocked.message).toMatch(/few messages/);
    expect(send).toHaveBeenCalledTimes(5);
  });

  it("fails gracefully when Resend is not configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const result = await sendContact(idle, form());
    expect(result.status).toBe("error");
    expect(result.message).toMatch(/isn't set up/);
    expect(send).not.toHaveBeenCalled();
  });

  it("reports an error when Resend rejects the email", async () => {
    send.mockResolvedValue({ data: null, error: { message: "domain not verified" } });
    const result = await sendContact(idle, form());
    expect(result.status).toBe("error");
    expect(result.values?.message).toBe("I have an idea for an app.");
  });

  it("reports an error when Resend throws", async () => {
    send.mockRejectedValue(new Error("network"));
    expect((await sendContact(idle, form())).status).toBe("error");
  });
});
