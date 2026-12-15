import type { LandingData, Page, Post } from "../types";
import API from "./axios";

/** Public data for the landing page. */
export async function getLanding(): Promise<LandingData> {
  const res = await API.get<LandingData>("blog/landing/");
  return res.data;
}

export type PostsQuery = {
  page?: number;
  category?: string;
};

/** One page of posts, newest first, optionally filtered by category name. */
export async function getPosts({ page = 1, category }: PostsQuery = {}): Promise<Page<Post>> {
  const res = await API.get<Page<Post>>("blog/posts/", {
    params: { page, ...(category && { category }) },
  });
  return res.data;
}

/** A single post with its full content. Rejects with a 404 error if it does not exist. */
export async function getPost(id: string): Promise<Post> {
  const res = await API.get<Post>(`blog/posts/${id}/`);
  return res.data;
}
