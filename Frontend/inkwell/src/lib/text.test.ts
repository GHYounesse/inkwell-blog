import { describe, expect, it } from "vitest";
import { excerpt, paragraphs, readingMinutes } from "./text";

describe("paragraphs", () => {
  it("starts a new paragraph at each blank line", () => {
    expect(paragraphs("One\ntwo\n\nThree\n \n\n  Four  ")).toEqual(["One\ntwo", "Three", "Four"]);
  });
  it("returns nothing for empty text", () => expect(paragraphs("  \n\n ")).toEqual([]));
});

describe("excerpt", () => {
  it("keeps short text as it is", () => expect(excerpt("Short   text")).toBe("Short text"));
  it("cuts at a word and adds an ellipsis", () => {
    expect(excerpt("alpha beta gamma delta", 12)).toBe("alpha beta…");
  });
});

describe("readingMinutes", () => {
  it("is at least one minute", () => expect(readingMinutes("hi")).toBe(1));
  it("rounds to whole minutes", () => expect(readingMinutes("word ".repeat(660))).toBe(3));
});
