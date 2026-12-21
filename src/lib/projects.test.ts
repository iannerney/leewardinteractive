import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { projects } from "./projects";

describe("projects", () => {
  it("has unique names", () => {
    expect(new Set(projects.map((p) => p.name)).size).toBe(projects.length);
  });

  it.each(projects)("$name has https links and a screenshot on disk", (p) => {
    expect(p.links.length).toBeGreaterThan(0);
    for (const l of p.links) expect(new URL(l.href).protocol).toBe("https:");
    expect(existsSync(join(process.cwd(), "public", p.image))).toBe(true);
    expect(p.summary.length).toBeGreaterThan(40);
  });
});
