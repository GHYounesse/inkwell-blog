import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { landing as copy } from "../content/landing";
import type { LandingData } from "../types";
import { makeCategory } from "../test-fixtures";
import Landing from "./Landing";

// A plain function (not vi.fn) so a rejected request leaves no unhandled rejection behind.
const api = vi.hoisted(() => ({ getLanding: (): Promise<unknown> => Promise.resolve() }));
vi.mock("../api/blog", () => ({ getLanding: () => api.getLanding(), getPosts: vi.fn() }));

const post = (id: number, title: string) => ({
  id,
  slug: `p-${id}`,
  title,
  excerpt: `Excerpt ${id}`,
  image: null,
  author: { id: 1, username: "ada" },
  category: "Tech",
  category_slug: "tech",
  published_at: "2026-12-03T12:00:00Z",
  total_likes: id,
  comments_count: 0,
});

const data: LandingData = {
  trending: [post(3, "Third"), post(2, "Second")],
  categories: [makeCategory(1, "Tech", { post_count: 2 })],
  stats: { posts: 2, authors: 1, comments: 0 },
};

const renderLanding = () =>
  render(
    <MemoryRouter>
      <Landing />
    </MemoryRouter>,
  );

describe("Landing", () => {
  it("shows trending posts and categories", async () => {
    api.getLanding = () => Promise.resolve(data);
    renderLanding();
    expect(await screen.findByRole("heading", { name: "Second" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { name: "Third" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /Tech/ }).length).toBeGreaterThan(0);
  });

  it("turns the manuscript page to the next trending post", async () => {
    api.getLanding = () => Promise.resolve(data);
    renderLanding();
    expect(await screen.findByRole("heading", { level: 2, name: "Third" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("heading", { level: 2, name: "Second" })).toBeInTheDocument();
    expect(screen.getByText("2 of 2")).toBeInTheDocument();
  });

  it("links trending posts to their pages", async () => {
    api.getLanding = () => Promise.resolve(data);
    renderLanding();
    await screen.findByRole("heading", { level: 2, name: /Third/ });
    expect(screen.getAllByRole("link", { name: "Third" })[0]).toHaveAttribute("href", "/posts/3");
  });

  it("shows the empty message when nothing is trending", async () => {
    api.getLanding = () => Promise.resolve({ ...data, trending: [], categories: [] });
    renderLanding();
    expect(await screen.findByText(copy.trending.empty)).toBeInTheDocument();
  });

  it("shows an error when the request fails", async () => {
    api.getLanding = () => Promise.reject(new Error("down"));
    renderLanding();
    expect(await screen.findByText(copy.trending.error)).toBeInTheDocument();
  });
});
