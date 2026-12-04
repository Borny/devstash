import { describe, expect, it } from "vitest";

import {
  formatDate,
  formatFullDate,
  formatTypeLabel,
  formatTypeName,
  getInitials,
} from "@/lib/format";

describe("formatDate", () => {
  it("formats as short month and day in UTC", () => {
    expect(formatDate(new Date("2026-12-03T23:30:00Z"))).toBe("Dec 3");
  });

  it("accepts an ISO string", () => {
    expect(formatDate("2026-01-15T00:00:00Z")).toBe("Jan 15");
  });
});

describe("formatFullDate", () => {
  it("includes the year", () => {
    expect(formatFullDate(new Date("2026-12-03T12:00:00Z"))).toBe("Dec 3, 2026");
  });
});

describe("formatTypeName", () => {
  it("capitalizes a lowercase type name without pluralizing", () => {
    expect(formatTypeName("snippet")).toBe("Snippet");
    expect(formatTypeName("link")).toBe("Link");
  });
});

describe("formatTypeLabel", () => {
  it("capitalizes and pluralizes a lowercase type name", () => {
    expect(formatTypeLabel("snippet")).toBe("Snippets");
    expect(formatTypeLabel("link")).toBe("Links");
  });
});

describe("getInitials", () => {
  it("uses the first and last name", () => {
    expect(getInitials("Brad Traversy")).toBe("BT");
    expect(getInitials("Ada Byron Lovelace")).toBe("AL");
  });

  it("uses one letter for a single name", () => {
    expect(getInitials("brad")).toBe("B");
  });

  it("ignores extra whitespace", () => {
    expect(getInitials("  ada   lovelace ")).toBe("AL");
  });

  it("falls back to ? when there is no name", () => {
    expect(getInitials(null)).toBe("?");
    expect(getInitials(undefined)).toBe("?");
    expect(getInitials("   ")).toBe("?");
  });
});
