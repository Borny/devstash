import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { rateLimitKey, retryAfterMinutes, tooManyAttemptsMessage } from "@/lib/rate-limit";

const NOW = new Date("2026-12-04T12:00:00Z").getTime();

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("retryAfterMinutes", () => {
  it("rounds up to whole minutes", () => {
    expect(retryAfterMinutes(NOW + 61_000)).toBe(2);
    expect(retryAfterMinutes(NOW + 15 * 60_000)).toBe(15);
  });

  it("never returns less than 1", () => {
    expect(retryAfterMinutes(NOW)).toBe(1);
    expect(retryAfterMinutes(NOW - 60_000)).toBe(1);
  });
});

describe("tooManyAttemptsMessage", () => {
  it("uses the singular for one minute", () => {
    expect(tooManyAttemptsMessage(NOW + 30_000)).toBe(
      "Too many attempts. Please try again in 1 minute.",
    );
  });

  it("uses the plural for several minutes", () => {
    expect(tooManyAttemptsMessage(NOW + 10 * 60_000)).toBe(
      "Too many attempts. Please try again in 10 minutes.",
    );
  });
});

describe("rateLimitKey", () => {
  it("joins the IP and email", () => {
    expect(rateLimitKey("1.2.3.4", "ada@example.com")).toBe("1.2.3.4:ada@example.com");
  });
});
