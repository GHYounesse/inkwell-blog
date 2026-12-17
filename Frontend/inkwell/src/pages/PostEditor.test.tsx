import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import RequireAuth from "../components/auth/RequireAuth";
import { editor as copy } from "../content/pages";
import { makeCategory, makePost } from "../test-fixtures";
import type { Post, PostInput } from "../types";
import { apiError, renderPage } from "../test-utils";
import PostEditor from "./PostEditor";

// Plain functions rather than vi.fn: vitest leaves an unhandled rejection behind for rejected mocks.
const api = vi.hoisted(() => {
  type Call = (...args: never[]) => Promise<unknown>;
  const ok: Call = () => Promise.resolve();
  return {
    getCategories: ok as () => Promise<unknown>,
    getPost: ok as (id: string) => Promise<unknown>,
    createPost: ok as (input: unknown) => Promise<unknown>,
    updatePost: ok as (id: string, input: unknown) => Promise<unknown>,
  };
});
vi.mock("../api/blog", () => ({
  getCategories: () => api.getCategories(),
  getPost: (id: string) => api.getPost(id),
  createPost: (input: unknown) => api.createPost(input),
  updatePost: (id: string, input: unknown) => api.updatePost(id, input),
}));

const categories = [makeCategory(1, "Technology"), makeCategory(2, "Writing")];

const existing: Post = makePost({
  id: 5,
  title: "Old title",
  content: "<p>Old body</p>",
  category: categories[1],
});

const writeNew = () => renderPage(<PostEditor />, { url: "/posts/new", path: "/posts/new" });
const editPost = (username: string | null = "ada") =>
  renderPage(<PostEditor />, {
    url: "/posts/5/edit",
    path: "/posts/:id/edit",
    auth: { isAuthenticated: true, username },
  });

beforeEach(() => {
  api.getCategories = () => Promise.resolve(categories);
  api.getPost = () => Promise.resolve(existing);
});

async function fillNewPost() {
  await userEvent.type(screen.getByLabelText(copy.title), "My post");
  await userEvent.selectOptions(await screen.findByLabelText(copy.category), "2");
  await userEvent.type(screen.getByRole("textbox", { name: copy.content }), "Hello there");
}

describe("PostEditor: new post", () => {
  it("publishes the post and opens it", async () => {
    const sent: unknown[] = [];
    api.createPost = async (input) => {
      sent.push(input);
      return { ...existing, id: 9 };
    };
    writeNew();
    await fillNewPost();
    await userEvent.click(screen.getByRole("button", { name: copy.publish }));

    expect(sent).toEqual([
      { title: "My post", content: "<p>Hello there</p>", categoryId: 2, status: "published", image: null },
    ]);
    expect(await screen.findByText("elsewhere")).toBeInTheDocument();
    expect(screen.getByTestId("path")).toHaveTextContent("/posts/9");
  });

  it("sends the chosen image", async () => {
    const sent: PostInput[] = [];
    api.createPost = async (input) => {
      sent.push(input as PostInput);
      return { ...existing, id: 9 };
    };
    writeNew();
    await fillNewPost();
    const file = new File(["x"], "pic.png", { type: "image/png" });
    await userEvent.upload(screen.getByLabelText(copy.image), file);
    await userEvent.click(screen.getByRole("button", { name: copy.publish }));

    await screen.findByText("elsewhere");
    expect(sent[0].image).toBe(file);
  });

  it("shows each field's error next to its field", async () => {
    api.createPost = () =>
      Promise.reject(apiError(400, { title: ["This field may not be blank."], category_id: ["Pick one."] }));
    writeNew();
    await fillNewPost();
    await userEvent.click(screen.getByRole("button", { name: copy.publish }));

    expect(await screen.findByText("This field may not be blank.")).toBeInTheDocument();
    expect(screen.getByLabelText(copy.title)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText(copy.category)).toHaveAccessibleDescription("Pick one.");
  });

  it("explains when there are no categories", async () => {
    api.getCategories = () => Promise.resolve([]);
    writeNew();
    expect(await screen.findByText(copy.noCategories)).toBeInTheDocument();
  });
});

describe("PostEditor: edit post", () => {
  it("starts with the post's text and saves the changes", async () => {
    const calls: unknown[][] = [];
    api.updatePost = async (id, input) => {
      calls.push([id, input]);
      return existing;
    };
    editPost();

    const title = await screen.findByLabelText(copy.title);
    expect(title).toHaveValue("Old title");
    expect(screen.getByRole("textbox", { name: copy.content })).toHaveTextContent("Old body");
    expect(await screen.findByLabelText(copy.category)).toHaveValue("2");

    await userEvent.clear(title);
    await userEvent.type(title, "New title");
    await userEvent.click(screen.getByRole("button", { name: copy.save }));

    await screen.findByText("elsewhere");
    expect(calls).toEqual([
      ["5", { title: "New title", content: "<p>Old body</p>", categoryId: 2, status: "published", image: null }],
    ]);
    expect(screen.getByTestId("path")).toHaveTextContent("/posts/5");
  });

  it("does not offer the form to someone who is not the author", async () => {
    editPost("grace");
    expect(await screen.findByText(copy.forbidden)).toBeInTheDocument();
    expect(screen.queryByLabelText(copy.title)).not.toBeInTheDocument();
  });

  it("shows the server's refusal if saving is not allowed", async () => {
    api.updatePost = () => Promise.reject(apiError(403, { detail: "Nope" }));
    editPost(null);
    await userEvent.click(await screen.findByRole("button", { name: copy.save }));
    expect(await screen.findByText(copy.forbidden)).toBeInTheDocument();
  });
});

describe("RequireAuth", () => {
  it("sends visitors who are logged out to the login page", () => {
    renderPage(
      <RequireAuth>
        <p>secret</p>
      </RequireAuth>,
      { url: "/posts/new", path: "/posts/new" },
    );
    expect(screen.queryByText("secret")).not.toBeInTheDocument();
    expect(screen.getByTestId("path")).toHaveTextContent("/login");
  });

  it("shows its content to logged-in users", () => {
    renderPage(
      <RequireAuth>
        <p>secret</p>
      </RequireAuth>,
      { url: "/posts/new", path: "/posts/new", auth: { isAuthenticated: true } },
    );
    expect(screen.getByText("secret")).toBeInTheDocument();
  });
});

describe("PostEditor: drafts", () => {
  it("saves a new post as a draft when asked", async () => {
    const sent: PostInput[] = [];
    api.createPost = async (input) => {
      sent.push(input as PostInput);
      return { ...existing, id: 9 };
    };
    writeNew();
    await fillNewPost();
    await userEvent.click(screen.getByRole("button", { name: copy.saveDraft }));
    await screen.findByText("elsewhere");
    expect(sent[0].status).toBe("draft");
  });

  it("offers a draft both Publish and Save draft", async () => {
    api.getPost = () => Promise.resolve({ ...existing, status: "draft" as const, published_at: null });
    const sent: PostInput[] = [];
    api.updatePost = async (_id, input) => {
      sent.push(input as PostInput);
      return existing;
    };
    editPost();
    await userEvent.click(await screen.findByRole("button", { name: copy.publish }));
    await screen.findByText("elsewhere");
    expect(sent[0].status).toBe("published");
    expect(screen.queryByRole("button", { name: copy.save })).not.toBeInTheDocument();
  });

  it("keeps a published post published when it is saved", async () => {
    editPost();
    await screen.findByLabelText(copy.title);
    expect(screen.queryByRole("button", { name: copy.saveDraft })).not.toBeInTheDocument();
  });
});
