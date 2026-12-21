import { describe, expect, it } from "vitest";
import { buildEmail, clientIp, escapeHtml, looksLikeBot, MIN_FILL_MS, parseContact, validateContact } from "./contact";

function form(entries: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) fd.set(k, v);
  return fd;
}

describe("parseContact", () => {
  it("trims values and defaults missing fields to empty strings", () => {
    expect(parseContact(form({ name: "  Ada  ", email: " ada@example.com " }))).toEqual({
      name: "Ada",
      email: "ada@example.com",
      company: "",
      message: "",
    });
  });

  it("strips line breaks from single-line fields but keeps them in the message", () => {
    const v = parseContact(form({ name: "Ada\r\nBcc: evil@example.com", company: "A\nB", message: "line 1\nline 2" }));
    expect(v.name).toBe("Ada Bcc: evil@example.com");
    expect(v.company).toBe("A B");
    expect(v.message).toBe("line 1\nline 2");
  });

  it("caps field lengths", () => {
    const v = parseContact(form({ name: "n".repeat(500), message: "m".repeat(9000) }));
    expect(v.name).toHaveLength(120);
    expect(v.message).toHaveLength(5000);
  });
});

describe("validateContact", () => {
  const ok = { name: "Ada", email: "ada@example.com", company: "", message: "I have an idea for an app." };

  it("accepts a complete submission", () => {
    expect(validateContact(ok)).toEqual({});
  });

  it("flags each missing or invalid field", () => {
    expect(Object.keys(validateContact({ name: "", email: "nope", company: "", message: "short" })).sort()).toEqual([
      "email",
      "message",
      "name",
    ]);
  });

  it.each(["plain", "a@b", "a b@c.com", "a@@b.com", "@b.com"])("rejects email %s", (email) => {
    expect(validateContact({ ...ok, email }).email).toBeDefined();
  });

  it.each(["a@b.co", "first.last+tag@sub.example.org"])("accepts email %s", (email) => {
    expect(validateContact({ ...ok, email }).email).toBeUndefined();
  });
});

describe("looksLikeBot", () => {
  const now = 1_000_000;

  it("flags a filled honeypot", () => {
    expect(looksLikeBot(form({ website: "http://spam", startedAt: String(now - 60_000) }), now)).toBe(true);
  });

  it("flags submissions that arrive too fast", () => {
    expect(looksLikeBot(form({ startedAt: String(now - (MIN_FILL_MS - 1)) }), now)).toBe(true);
  });

  it("flags a missing or garbage timestamp", () => {
    expect(looksLikeBot(form({ startedAt: "abc" }), now)).toBe(true);
  });

  it("passes a human-paced submission", () => {
    expect(looksLikeBot(form({ website: "", startedAt: String(now - MIN_FILL_MS) }), now)).toBe(false);
  });
});

describe("buildEmail", () => {
  it("escapes visitor input in the HTML body", () => {
    const { html, text } = buildEmail({
      name: "<script>alert(1)</script>",
      email: "a@b.co",
      company: 'Acme & "Sons"',
      message: "<img src=x onerror=1>",
    });
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img");
    expect(html).toContain("Acme &amp; &quot;Sons&quot;");
    expect(text).toContain("<img src=x onerror=1>");
  });

  it("only mentions the company when one was given", () => {
    const base = { name: "Ada", email: "a@b.co", message: "Hello there, world" };
    expect(buildEmail({ ...base, company: "" }).subject).toBe("New inquiry from Ada");
    expect(buildEmail({ ...base, company: "" }).text).not.toContain("Company:");
    expect(buildEmail({ ...base, company: "Acme" }).subject).toBe("New inquiry from Ada (Acme)");
  });
});

describe("escapeHtml", () => {
  it("escapes the five significant characters", () => {
    expect(escapeHtml(`<a href="x">Tom & 'Jerry'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/a&gt;",
    );
  });
});

describe("clientIp", () => {
  const from = (h: Record<string, string>) => (name: string) => h[name] ?? null;

  it("uses the first forwarded hop", () => {
    expect(clientIp(from({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe("203.0.113.7");
  });

  it("falls back to x-real-ip, then unknown", () => {
    expect(clientIp(from({ "x-real-ip": "198.51.100.2" }))).toBe("198.51.100.2");
    expect(clientIp(from({}))).toBe("unknown");
  });
});
