import { describe, expect, it } from "vitest";
import { postsInCategory, routes } from "./routes";

describe("postsInCategory", () => {
  it("links to the posts page filtered by category", () => {
    expect(postsInCategory("Tech")).toBe(`${routes.posts}?category=Tech`);
  });
  it("encodes special characters", () => {
    expect(postsInCategory("Arts & Crafts")).toBe(`${routes.posts}?category=Arts%20%26%20Crafts`);
  });
});
