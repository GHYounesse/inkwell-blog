import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { postActions, postPage } from "../content/pages";
import type { Post } from "../types";
import { makeCategory, makePost } from "../test-fixtures";
import { apiError, renderPage } from "../test-utils";
import PostDetail from "./PostDetail";

// A plain function (not vi.fn) so a rejected request leaves no unhandled rejection behind.
const api = vi.hoisted(() => {
  type Fetch = (id: string) => Promise<unknown>;
  const initial: Fetch = () => Promise.resolve();
  return { getPost: initial, deletePost: initial };
});
vi.mock("../api/blog", () => ({
  getPost: (id: string) => api.getPost(id),
  deletePost: (id: string) => api.deletePost(id),
}));

const post: Post = makePost({
  id: 7,
  title: "A week in Rome",
  content:
    '<p>First paragraph.</p><h2>A heading</h2><p>Second <strong>bold</strong> and <span class="c-red">red</span>.</p>',
  reading_minutes: 4,
  category: makeCategory(2, "Travel"),
  total_likes: 3,
  views: 12,
  comments: [{}, {}],
});

const show = () => renderPage(<PostDetail />, { url: "/posts/7", path: "/posts/:id" });

describe("PostDetail", () => {
  it("shows the post with its details", async () => {
    api.getPost = () => Promise.resolve(post);
    show();

    expect(await screen.findByRole("heading", { level: 1, name: "A week in Rome" })).toBeInTheDocument();
    expect(screen.getByText("First paragraph.")).toBeInTheDocument();
    expect(screen.getByText(/Second/)).toBeInTheDocument();
    expect(screen.getByText("ada")).toBeInTheDocument();
    expect(screen.getByText("Dec 3, 2026")).toBeInTheDocument();
    expect(screen.getByText("3 likes")).toBeInTheDocument();
    expect(screen.getByText("2 comments")).toBeInTheDocument();
    expect(screen.getByText(postPage.readingTime(4))).toBeInTheDocument();
    expect(screen.getByRole("link", { name: `${postPage.moreIn} Travel` })).toHaveAttribute(
      "href",
      "/posts?category=travel",
    );
    expect(screen.getByText("12 views")).toBeInTheDocument();
  });

  it("tells the author when the post is a draft", async () => {
    api.getPost = () => Promise.resolve({ ...post, status: "draft" as const, published_at: null });
    show();
    expect(await screen.findByText(postPage.draftNotice)).toBeInTheDocument();
  });

  it("shows the post's formatting", async () => {
    api.getPost = () => Promise.resolve(post);
    const { container } = show();
    await screen.findByRole("heading", { level: 1 });
    expect(screen.getByRole("heading", { level: 2, name: "A heading" })).toBeInTheDocument();
    expect(container.querySelector(".post-body strong")).toHaveTextContent("bold");
    expect(container.querySelector(".post-body .c-red")).toHaveTextContent("red");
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

describe("PostDetail: author actions", () => {
  const showAs = (username: string | null) =>
    renderPage(<PostDetail />, {
      url: "/posts/7",
      path: "/posts/:id",
      auth: { isAuthenticated: username !== null, username },
    });

  it("offers edit and delete to the author", async () => {
    api.getPost = () => Promise.resolve(post);
    showAs("ada");
    expect(await screen.findByRole("link", { name: postActions.edit })).toHaveAttribute(
      "href",
      "/posts/7/edit",
    );
    expect(screen.getByRole("button", { name: postActions.delete })).toBeInTheDocument();
  });

  it("offers nothing to other readers", async () => {
    api.getPost = () => Promise.resolve(post);
    showAs("grace");
    await screen.findByRole("heading", { level: 1 });
    expect(screen.queryByRole("link", { name: postActions.edit })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: postActions.delete })).not.toBeInTheDocument();
  });

  it("offers nothing to logged-out visitors", async () => {
    api.getPost = () => Promise.resolve(post);
    showAs(null);
    await screen.findByRole("heading", { level: 1 });
    expect(screen.queryByRole("button", { name: postActions.delete })).not.toBeInTheDocument();
  });

  it("asks before deleting, then deletes and returns to the feed", async () => {
    const deleted: string[] = [];
    api.getPost = () => Promise.resolve(post);
    api.deletePost = async (id) => void deleted.push(String(id));
    showAs("ada");

    await userEvent.click(await screen.findByRole("button", { name: postActions.delete }));
    expect(screen.getByText(postActions.confirm)).toBeInTheDocument();
    expect(deleted).toEqual([]);

    await userEvent.click(screen.getByRole("button", { name: postActions.confirmYes }));
    await screen.findByText("elsewhere");
    expect(deleted).toEqual(["7"]);
    expect(screen.getByTestId("path")).toHaveTextContent("/posts");
  });

  it("keeps the post when the author changes their mind", async () => {
    api.getPost = () => Promise.resolve(post);
    showAs("ada");
    await userEvent.click(await screen.findByRole("button", { name: postActions.delete }));
    await userEvent.click(screen.getByRole("button", { name: postActions.confirmNo }));
    expect(screen.queryByText(postActions.confirm)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: postActions.delete })).toBeInTheDocument();
  });

  it("reports a failed delete", async () => {
    api.getPost = () => Promise.resolve(post);
    api.deletePost = () => Promise.reject(apiError(500, "oops"));
    showAs("ada");
    await userEvent.click(await screen.findByRole("button", { name: postActions.delete }));
    await userEvent.click(screen.getByRole("button", { name: postActions.confirmYes }));
    expect(await screen.findByText(postActions.failed)).toBeInTheDocument();
  });
});
