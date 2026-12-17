import type { Category, CategoryWithCount, Post } from "./types";

/** A category as the API returns it. */
export const makeCategory = (
  id: number,
  name: string,
  overrides: Partial<CategoryWithCount> = {},
): CategoryWithCount => ({
  id,
  name,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  description: "",
  post_count: 0,
  ...overrides,
});

/** A published post as the API returns it. */
export const makePost = (overrides: Partial<Post> = {}): Post => ({
  id: 1,
  slug: "post-1",
  title: "Post 1",
  content: "<p>Body</p>",
  excerpt: "Body",
  reading_minutes: 1,
  image: null,
  author: { id: 1, username: "ada" },
  category: makeCategory(1, "Tech") as Category,
  status: "published",
  published_at: "2026-12-03T12:00:00Z",
  created_at: "2026-12-03T12:00:00Z",
  updated_at: "2026-12-03T12:00:00Z",
  views: 0,
  total_likes: 0,
  comments: [],
  is_liked: false,
  is_saved: false,
  ...overrides,
});
