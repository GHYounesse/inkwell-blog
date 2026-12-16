import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import RequireAdmin from "../components/auth/RequireAdmin";
import { categoriesPage as copy, categoryEditor } from "../content/pages";
import type { CategoryWithCount } from "../types";
import { makeCategory } from "../test-fixtures";
import { apiError, renderPage } from "../test-utils";
import Categories from "./Categories";
import CategoryEditor from "./CategoryEditor";

// Plain functions rather than vi.fn: vitest leaves an unhandled rejection behind for rejected mocks.
const api = vi.hoisted(() => {
  type Call = (...args: never[]) => Promise<unknown>;
  const ok: Call = () => Promise.resolve();
  return {
    getCategories: ok as () => Promise<unknown>,
    getCategory: ok as (id: string) => Promise<unknown>,
    createCategory: ok as (input: unknown) => Promise<unknown>,
    updateCategory: ok as (id: string, input: unknown) => Promise<unknown>,
    deleteCategory: ok as (id: number) => Promise<unknown>,
  };
});
vi.mock("../api/blog", () => ({
  getCategories: () => api.getCategories(),
  getCategory: (id: string) => api.getCategory(id),
  createCategory: (input: unknown) => api.createCategory(input),
  updateCategory: (id: string, input: unknown) => api.updateCategory(id, input),
  deleteCategory: (id: number) => api.deleteCategory(id),
}));

const travel: CategoryWithCount = makeCategory(3, "Travel", { post_count: 2, description: "Places and the road there." });
const food: CategoryWithCount = makeCategory(4, "Food");

beforeEach(() => {
  api.getCategories = () => Promise.resolve([travel, food]);
  api.getCategory = () => Promise.resolve(travel);
});

const admin = { isAuthenticated: true, username: "root", isStaff: true };
const member = { isAuthenticated: true, username: "ada", isStaff: false };

describe("Categories list", () => {
  it("shows each category with its post count, linking to its posts", async () => {
    renderPage(<Categories />);
    const link = await screen.findByRole("link", { name: "Travel" });
    expect(link).toHaveAttribute("href", "/posts?category=travel");
    expect(screen.getByText("2 posts")).toBeInTheDocument();
    expect(screen.getByText("Places and the road there.")).toBeInTheDocument();
    expect(screen.getByText("0 posts")).toBeInTheDocument();
  });

  it("offers no management to visitors or members", async () => {
    renderPage(<Categories />, { auth: member });
    await screen.findByRole("link", { name: "Travel" });
    expect(screen.queryByRole("link", { name: copy.add })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Rename/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Delete/ })).not.toBeInTheDocument();
  });

  it("gives admins add and rename links", async () => {
    renderPage(<Categories />, { auth: admin });
    expect(await screen.findByRole("link", { name: copy.add })).toHaveAttribute("href", "/categories/new");
    expect(screen.getByRole("link", { name: "Rename Travel" })).toHaveAttribute(
      "href",
      "/categories/3/edit",
    );
  });

  it("asks before deleting, then removes the row", async () => {
    const deleted: number[] = [];
    api.deleteCategory = async (id) => void deleted.push(id);
    renderPage(<Categories />, { auth: admin });

    await userEvent.click(await screen.findByRole("button", { name: "Delete Food" }));
    expect(screen.getByText(copy.confirm("Food"))).toBeInTheDocument();
    expect(deleted).toEqual([]);

    await userEvent.click(screen.getByRole("button", { name: copy.confirmYes }));
    await vi.waitFor(() => expect(screen.queryByRole("link", { name: "Food" })).not.toBeInTheDocument());
    expect(deleted).toEqual([4]);
    expect(screen.getByRole("link", { name: "Travel" })).toBeInTheDocument();
  });

  it("shows the server's reason when a category cannot be deleted", async () => {
    api.deleteCategory = () =>
      Promise.reject(apiError(409, { detail: "This category still has posts. Move or delete them first." }));
    renderPage(<Categories />, { auth: admin });

    await userEvent.click(await screen.findByRole("button", { name: "Delete Travel" }));
    await userEvent.click(screen.getByRole("button", { name: copy.confirmYes }));
    expect(await screen.findByText(/still has posts/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Travel" })).toBeInTheDocument();
  });

  it("can be dismissed without deleting", async () => {
    renderPage(<Categories />, { auth: admin });
    const row = (await screen.findByRole("link", { name: "Food" })).closest("li")!;
    await userEvent.click(within(row).getByRole("button", { name: "Delete Food" }));
    await userEvent.click(within(row).getByRole("button", { name: copy.confirmNo }));
    expect(within(row).getByRole("button", { name: "Delete Food" })).toBeInTheDocument();
  });

  it("invites admins to add the first category", async () => {
    api.getCategories = () => Promise.resolve([]);
    renderPage(<Categories />, { auth: admin });
    expect(await screen.findByText(copy.emptyAdmin)).toBeInTheDocument();
  });
});

describe("CategoryEditor", () => {
  const add = () => renderPage(<CategoryEditor />, { url: "/categories/new", path: "/categories/new", auth: admin });

  it("adds a category and returns to the list", async () => {
    const created: unknown[] = [];
    api.createCategory = async (input) => void created.push(input);
    add();
    await userEvent.type(screen.getByLabelText(categoryEditor.name), "Music");
    await userEvent.type(screen.getByLabelText(categoryEditor.description), "Records and gigs.");
    await userEvent.click(screen.getByRole("button", { name: categoryEditor.create }));
    await screen.findByText("elsewhere");
    expect(created).toEqual([{ name: "Music", description: "Records and gigs." }]);
    expect(screen.getByTestId("path")).toHaveTextContent("/categories");
  });

  it("shows the name error beside the field", async () => {
    api.createCategory = () =>
      Promise.reject(apiError(400, { name: ["A category with this name already exists."] }));
    add();
    await userEvent.type(screen.getByLabelText(categoryEditor.name), "Food");
    await userEvent.click(screen.getByRole("button", { name: categoryEditor.create }));
    expect(await screen.findByText("A category with this name already exists.")).toBeInTheDocument();
    expect(screen.getByLabelText(categoryEditor.name)).toHaveAttribute("aria-invalid", "true");
  });

  it("renames a category from its current name", async () => {
    const calls: unknown[][] = [];
    api.updateCategory = async (id, input) => void calls.push([id, input]);
    renderPage(<CategoryEditor />, { url: "/categories/3/edit", path: "/categories/:id/edit", auth: admin });

    const input = await screen.findByLabelText(categoryEditor.name);
    expect(input).toHaveValue("Travel");
    expect(screen.getByLabelText(categoryEditor.description)).toHaveValue("Places and the road there.");
    await userEvent.clear(input);
    await userEvent.type(input, "Journeys");
    await userEvent.click(screen.getByRole("button", { name: categoryEditor.save }));
    await screen.findByText("elsewhere");
    expect(calls).toEqual([["3", { name: "Journeys", description: "Places and the road there." }]]);
  });

  it("says when the category no longer exists", async () => {
    api.getCategory = () => Promise.reject(apiError(404, { detail: "Not found." }));
    renderPage(<CategoryEditor />, { url: "/categories/9/edit", path: "/categories/:id/edit", auth: admin });
    expect(await screen.findByText(categoryEditor.notFound)).toBeInTheDocument();
  });
});

describe("RequireAdmin", () => {
  const guard = (auth: object) =>
    renderPage(
      <RequireAdmin>
        <p>admin only</p>
      </RequireAdmin>,
      { url: "/categories/new", path: "/categories/new", auth },
    );

  it("sends logged-out visitors to log in", () => {
    guard({});
    expect(screen.getByTestId("path")).toHaveTextContent("/login");
  });

  it("turns members away", () => {
    guard(member);
    expect(screen.getByText(categoryEditor.forbidden)).toBeInTheDocument();
    expect(screen.queryByText("admin only")).not.toBeInTheDocument();
  });

  it("waits for the profile before deciding", () => {
    guard({ isAuthenticated: true, username: null, isStaff: false });
    expect(screen.getByText(categoryEditor.loading)).toBeInTheDocument();
  });

  it("lets admins in", () => {
    guard(admin);
    expect(screen.getByText("admin only")).toBeInTheDocument();
  });
});
