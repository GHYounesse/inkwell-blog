import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { posts as copy } from "../content/pages";
import { makeCategory, makePost } from "../test-fixtures";
import Posts from "./Posts";

vi.mock("../api/blog", () => ({ getLanding: vi.fn(), getPosts: vi.fn() }));
import { getLanding, getPosts } from "../api/blog";

const post = (id: number) => makePost({ id, title: `Post ${id}` });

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
      categories: [makeCategory(1, "Tech", { post_count: 1 })],
      stats: { posts: 0, authors: 0, comments: 0 },
    });
  });

  it("lists posts and asks the API for the category in the URL", async () => {
    vi.mocked(getPosts).mockResolvedValue({ count: 1, next: null, previous: null, results: [post(1)] });
    renderAt("/posts?category=tech");
    expect(await screen.findByRole("heading", { name: "Post 1" })).toBeInTheDocument();
    expect(getPosts).toHaveBeenCalledWith({ page: 1, category: "tech", status: undefined });
  });

  it("links each post to its page", async () => {
    vi.mocked(getPosts).mockResolvedValue({ count: 1, next: null, previous: null, results: [post(4)] });
    renderAt("/posts");
    expect(await screen.findByRole("link", { name: "Post 4" })).toHaveAttribute("href", "/posts/4");
  });

  it("shows the empty message for a category", async () => {
    vi.mocked(getPosts).mockResolvedValue({ count: 0, next: null, previous: null, results: [] });
    renderAt("/posts?category=tech");
    expect(await screen.findByText(copy.emptyInCategory("Tech"))).toBeInTheDocument();
  });

  it("moves to the next page", async () => {
    vi.mocked(getPosts).mockResolvedValue({ count: 12, next: "x", previous: null, results: [post(1)] });
    renderAt("/posts");
    await userEvent.click(await screen.findByRole("button", { name: copy.older }));
    expect(getPosts).toHaveBeenLastCalledWith({ page: 2, category: "", status: undefined });
  });

  describe("drafts", () => {
    const asUser = (url: string, isAuthenticated: boolean) =>
      render(
        <AuthContext.Provider
          value={{ login: async () => {}, logout: () => {}, isAuthenticated, username: "ada", isStaff: false }}
        >
          <MemoryRouter initialEntries={[url]}>
            <Posts />
          </MemoryRouter>
        </AuthContext.Provider>,
      );

    it("links logged-in users to their drafts", async () => {
      vi.mocked(getPosts).mockResolvedValue({ count: 0, next: null, previous: null, results: [] });
      asUser("/posts", true);
      expect(await screen.findByRole("link", { name: copy.drafts })).toHaveAttribute(
        "href",
        "/posts?status=draft",
      );
    });

    it("hides the drafts link from visitors", async () => {
      vi.mocked(getPosts).mockResolvedValue({ count: 0, next: null, previous: null, results: [] });
      asUser("/posts", false);
      await screen.findByText(copy.empty);
      expect(screen.queryByRole("link", { name: copy.drafts })).not.toBeInTheDocument();
    });

    it("asks for drafts and labels them", async () => {
      vi.mocked(getPosts).mockResolvedValue({
        count: 1,
        next: null,
        previous: null,
        results: [{ ...post(3), status: "draft", published_at: null }],
      });
      asUser("/posts?status=draft", true);
      expect(await screen.findByRole("heading", { level: 1, name: copy.drafts })).toBeInTheDocument();
      expect(await screen.findByText("Draft")).toBeInTheDocument();
      expect(getPosts).toHaveBeenCalledWith({ page: 1, category: "", status: "draft" });
    });

    it("explains when there are no drafts", async () => {
      vi.mocked(getPosts).mockResolvedValue({ count: 0, next: null, previous: null, results: [] });
      asUser("/posts?status=draft", true);
      expect(await screen.findByText(copy.emptyDrafts)).toBeInTheDocument();
    });
  });
});
