import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rateLimit, resetRateLimit } from "./rateLimit";

describe("rateLimit", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetRateLimit();
  });
  afterEach(() => vi.useRealTimers());

  it("allows up to the limit, then blocks", () => {
    for (let i = 0; i < 3; i++) expect(rateLimit("a", 3, 1000)).toBe(true);
    expect(rateLimit("a", 3, 1000)).toBe(false);
  });

  it("tracks keys independently", () => {
    expect(rateLimit("a", 1, 1000)).toBe(true);
    expect(rateLimit("a", 1, 1000)).toBe(false);
    expect(rateLimit("b", 1, 1000)).toBe(true);
  });

  it("lets requests through again once the window passes", () => {
    expect(rateLimit("a", 1, 1000)).toBe(true);
    vi.advanceTimersByTime(999);
    expect(rateLimit("a", 1, 1000)).toBe(false);
    vi.advanceTimersByTime(2);
    expect(rateLimit("a", 1, 1000)).toBe(true);
  });

  it("does not extend the window with blocked attempts", () => {
    expect(rateLimit("a", 1, 1000)).toBe(true);
    vi.advanceTimersByTime(600);
    expect(rateLimit("a", 1, 1000)).toBe(false);
    vi.advanceTimersByTime(401);
    expect(rateLimit("a", 1, 1000)).toBe(true);
  });
});
