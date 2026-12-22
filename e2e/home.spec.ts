import { expect, test } from "@playwright/test";

const projects = [
  { name: "Thrive25", href: "https://www.thrive25.com/" },
  { name: "EasyTapList", href: "https://www.easytaplist.com/" },
  { name: "RangeRecap", href: "https://www.rangerecap.com/" },
  { name: "Skyway Bridge Status", href: "https://www.skywaybridgestatus.com/" },
];

test.describe("home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("is server-rendered with the headline and metadata", async ({ page, request }) => {
    const html = await (await request.get("/")).text();
    expect(html).toContain("We make products");
    expect(html).toContain("Skyway Bridge Status");

    await expect(page).toHaveTitle(/Leeward Interactive/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("help you thrive.");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image/);
  });

  test("lists every project with a link that opens safely in a new tab", async ({ page }) => {
    for (const p of projects) {
      await expect(page.getByRole("heading", { name: p.name, level: 3 })).toBeVisible();
      const link = page.locator(`a[href="${p.href}"]`);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
    }
  });

  test("loads every project screenshot", async ({ page }) => {
    const images = page.locator(".browser__img");
    await expect(images).toHaveCount(projects.length);
    for (const img of await images.all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    }
  });

  test("names the legal entity and never the employer", async ({ page }) => {
    await expect(page.getByRole("contentinfo")).toContainText("IMN Services, LLC, d/b/a Leeward Interactive");
    await expect(page.getByRole("contentinfo")).toContainText("Leeward Interactive™ is a trademark of Ian Nerney.");
    await expect(page.getByRole("contentinfo").getByRole("link", { name: "Ian Nerney" })).toHaveAttribute(
      "href",
      "https://iannerney.com",
    );
    // The mark is part of the wordmark itself, in the nav and in the footer.
    await expect(page.locator("svg[aria-label='Leeward Interactive'] text")).toHaveText(["™", "™"]);
    await expect(page.locator(".nav__brand")).toHaveCSS("text-decoration-line", "none");
    await expect(page.locator("body")).not.toContainText(/webstaurant/i);
  });

  test("nav CTA jumps to the contact form", async ({ page }) => {
    await page.getByRole("link", { name: "Get in touch" }).click();
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.getByLabel("Name")).toBeInViewport();
  });

  test("has no horizontal overflow", async ({ page }) => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("logs no console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.reload();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });
});

test.describe("contact form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/#contact");
    // The server quietly drops submissions that arrive within 3s of load.
    await page.waitForTimeout(3200);
  });

  test("shows inline errors and keeps what was typed", async ({ page }) => {
    await page.getByLabel("Name").fill("Test Person");
    await page.getByLabel("Email").fill("not-an-email");
    await page.getByLabel("What would you like to build?").fill("Hi");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText("That email doesn't look right.")).toBeVisible();
    await expect(page.getByText("Tell me a little more about your idea.")).toBeVisible();
    await expect(page.getByLabel("Name")).toHaveValue("Test Person");
    await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  });

  test("fails gracefully when email sending is not configured", async ({ page }) => {
    await page.getByLabel("Name").fill("Test Person");
    await page.getByLabel("Email").fill("test@example.com");
    await page.getByLabel("What would you like to build?").fill("An app that does something great.");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText("The contact form isn't set up yet.")).toBeVisible();
    await expect(page.getByLabel("What would you like to build?")).toHaveValue("An app that does something great.");
  });
});

test("unknown paths get the 404 page", async ({ page }) => {
  const res = await page.goto("/nope");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Back to the homepage" })).toBeVisible();
});

test("sends security headers", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test.describe("SEO", () => {
  test("has canonical, description and one h1", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.leewardinteractive.com");
    const description = await page.locator('meta[name="description"]').getAttribute("content");
    expect(description!.length).toBeGreaterThan(70);
    expect(description!.length).toBeLessThanOrEqual(170);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
  });

  test("every image has alt text", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('img:not([alt]), img[alt=""]')).toHaveCount(0);
  });

  test("ships valid structured data", async ({ page }) => {
    await page.goto("/");
    const raw = await page.locator('script[type="application/ld+json"]').textContent();
    const graph = JSON.parse(raw!)["@graph"] as { "@type": string; [k: string]: unknown }[];
    const org = graph.find((n) => n["@type"] === "Organization");
    expect(org).toMatchObject({ name: "Leeward Interactive", legalName: "IMN Services, LLC" });
    const list = graph.find((n) => n["@type"] === "ItemList");
    expect(list!.itemListElement).toHaveLength(4);
  });

  test("serves robots.txt and a sitemap", async ({ request }) => {
    expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap: https://www.leewardinteractive.com/sitemap.xml");
    expect(await (await request.get("/sitemap.xml")).text()).toContain("<loc>https://www.leewardinteractive.com/</loc>");
  });
});

test("scrolled nav is the only fixed layer at the top edge and is opaque (iOS status bar tint)", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 600));
  const nav = page.locator("header.nav");
  await expect(nav).toHaveAttribute("data-scrolled", "");
  // Fully opaque: iOS Safari only tints the status bar from a solid background-color.
  await expect.poll(() => nav.evaluate((n) => getComputedStyle(n).backgroundColor)).toBe("rgb(4, 24, 44)");
  expect(await nav.evaluate((n) => getComputedStyle(n).backdropFilter)).toBe("none");

  const fixedAtTop = await page.evaluate(() => {
    const found: string[] = [];
    const check = (el: Element, pseudo?: string) => {
      const s = getComputedStyle(el, pseudo);
      if (s.position === "fixed" && s.display !== "none" && parseFloat(s.top) <= 4) {
        found.push(el.tagName.toLowerCase() + (pseudo ?? ""));
      }
    };
    for (const el of document.querySelectorAll("*")) {
      check(el);
      check(el, "::before");
      check(el, "::after");
    }
    return found;
  });
  expect(fixedAtTop).toEqual(["header"]);
});
