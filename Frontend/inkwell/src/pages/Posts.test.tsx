import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { posts as copy } from "../content/pages";
import Posts from "./Posts";

vi.mock("../api/blog", () => ({ getLanding: vi.fn(), getPosts: vi.fn() }));
import { getLanding, getPosts } from "../api/blog";

const post = (id: number) => ({
  id,
  title: `Post ${id}`,
  content: "Body",
  author: { id: 1, username: "ada" },
  categorie: { id: 1, categorie_name: "Tech" },
  date_posted: "2026-12-03T12:00:00Z",
  total_likes: 0,
  comments: [],
  is_liked: false,
});

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Posts />
    </MemoryRouter>,
  );

describe("Posts", () => {
  beforeEach(() => {
    vi.mocked(getLanding).mockResolvedValue({
      trending: [],
      categories: [{ id: 1, categorie_name: "Tech", post_count: 1 }],
      stats: { posts: 0, authors: 0, comments: 0 },
    });
  });

  it("lists posts and asks the API for the category in the URL", async () => {
    vi.mocked(getPosts).mockResolvedValue({ count: 1, next: null, previous: null, results: [post(1)] });
    renderAt("/posts?category=Tech");
    expect(await screen.findByRole("heading", { name: "Post 1" })).toBeInTheDocument();
    expect(getPosts).toHaveBeenCalledWith({ page: 1, category: "Tech" });
  });

  it("links each post to its page", async () => {
    vi.mocked(getPosts).mockResolvedValue({ count: 1, next: null, previous: null, results: [post(4)] });
    renderAt("/posts");
    expect(await screen.findByRole("link", { name: "Post 4" })).toHaveAttribute("href", "/posts/4");
  });

  it("shows the empty message for a category", async () => {
    vi.mocked(getPosts).mockResolvedValue({ count: 0, next: null, previous: null, results: [] });
    renderAt("/posts?category=Tech");
    expect(await screen.findByText(copy.emptyInCategory("Tech"))).toBeInTheDocument();
  });

  it("moves to the next page", async () => {
    vi.mocked(getPosts).mockResolvedValue({ count: 12, next: "x", previous: null, results: [post(1)] });
    renderAt("/posts");
    await userEvent.click(await screen.findByRole("button", { name: copy.older }));
    expect(getPosts).toHaveBeenLastCalledWith({ page: 2, category: "" });
  });
});
