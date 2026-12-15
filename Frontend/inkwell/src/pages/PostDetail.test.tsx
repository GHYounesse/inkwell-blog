import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { postPage } from "../content/pages";
import type { Post } from "../types";
import { apiError, renderPage } from "../test-utils";
import PostDetail from "./PostDetail";

// A plain function (not vi.fn) so a rejected request leaves no unhandled rejection behind.
const api = vi.hoisted(() => {
  type Fetch = (id: string) => Promise<unknown>;
  const initial: Fetch = () => Promise.resolve();
  return { getPost: initial };
});
vi.mock("../api/blog", () => ({ getPost: (id: string) => api.getPost(id) }));

const post: Post = {
  id: 7,
  title: "A week in Rome",
  content: "First paragraph.\n\nSecond paragraph\nwith a line break.",
  image: null,
  author: { id: 1, username: "ada" },
  categorie: { id: 2, categorie_name: "Travel" },
  date_posted: "2026-12-03T12:00:00Z",
  total_likes: 3,
  comments: [{}, {}],
  is_liked: false,
};

const show = () => renderPage(<PostDetail />, { url: "/posts/7", path: "/posts/:id" });

describe("PostDetail", () => {
  it("shows the post with its details", async () => {
    api.getPost = () => Promise.resolve(post);
    show();

    expect(await screen.findByRole("heading", { level: 1, name: "A week in Rome" })).toBeInTheDocument();
    expect(screen.getByText("First paragraph.")).toBeInTheDocument();
    expect(screen.getByText(/Second paragraph/)).toBeInTheDocument();
    expect(screen.getByText("ada")).toBeInTheDocument();
    expect(screen.getByText("Dec 3, 2026")).toBeInTheDocument();
    expect(screen.getByText("3 likes")).toBeInTheDocument();
    expect(screen.getByText("2 comments")).toBeInTheDocument();
    expect(screen.getByText(postPage.readingTime(1))).toBeInTheDocument();
    expect(screen.getByRole("link", { name: `${postPage.moreIn} Travel` })).toHaveAttribute(
      "href",
      "/posts?category=Travel",
    );
  });

  it("splits the text into paragraphs", async () => {
    api.getPost = () => Promise.resolve(post);
    const { container } = show();
    await screen.findByRole("heading", { level: 1 });
    expect(container.querySelectorAll("p.whitespace-pre-line")).toHaveLength(2);
  });

  it("says when the post does not exist", async () => {
    api.getPost = () => Promise.reject(apiError(404, { detail: "Not found." }));
    show();
    expect(await screen.findByRole("heading", { name: postPage.notFoundTitle })).toBeInTheDocument();
  });

  it("shows an error for other failures", async () => {
    api.getPost = () => Promise.reject(apiError(500, "oops"));
    show();
    expect(await screen.findByText(postPage.error)).toBeInTheDocument();
  });

  it("sets the tab title", async () => {
    api.getPost = () => Promise.resolve(post);
    show();
    await screen.findByRole("heading", { level: 1 });
    expect(document.title).toBe("A week in Rome - Inkwell");
  });
});
