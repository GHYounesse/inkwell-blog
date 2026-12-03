import { describe, expect, it } from "vitest";
import { count, formatDate } from "./format";

describe("count", () => {
  it("uses the singular for 1", () => expect(count(1, "like")).toBe("1 like"));
  it("uses the plural otherwise", () => {
    expect(count(0, "like")).toBe("0 likes");
    expect(count(2, "like")).toBe("2 likes");
  });
  it("accepts an irregular plural", () => expect(count(2, "person", "people")).toBe("2 people"));
});

describe("formatDate", () => {
  it("formats an ISO date", () => expect(formatDate("2026-12-03T12:00:00Z")).toBe("Dec 3, 2026"));
  it("returns an empty string when missing", () => expect(formatDate()).toBe(""));
});
