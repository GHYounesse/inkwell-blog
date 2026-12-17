import type { CategoryInput, CategoryWithCount, LandingData, Page, Post, PostInput, PostStatus } from "../types";
import API from "./axios";

/** Public data for the landing page. */
export async function getLanding(): Promise<LandingData> {
  const res = await API.get<LandingData>("blog/landing/");
  return res.data;
}

export type PostsQuery = {
  page?: number;
  /** Category slug. */
  category?: string;
  /** "draft" lists the logged-in user's own drafts. */
  status?: PostStatus;
};

/** One page of posts, newest first, optionally filtered by category or showing the user's drafts. */
export async function getPosts({ page = 1, category, status }: PostsQuery = {}): Promise<Page<Post>> {
  const res = await API.get<Page<Post>>("blog/posts/", {
    params: { page, ...(category && { category }), ...(status && { status }) },
  });
  return res.data;
}

/** A single post with its full content. Rejects with a 404 error if it does not exist. */
export async function getPost(id: string): Promise<Post> {
  const res = await API.get<Post>(`blog/posts/${id}/`);
  return res.data;
}

/** Every category, for the category picker. */
export async function getCategories(): Promise<CategoryWithCount[]> {
  const res = await API.get<CategoryWithCount[]>("blog/categories/");
  return res.data;
}

export async function getCategory(id: string): Promise<CategoryWithCount> {
  const res = await API.get<CategoryWithCount>(`blog/categories/${id}/`);
  return res.data;
}

/** Add a category. Admins only. */
export async function createCategory(input: CategoryInput): Promise<CategoryWithCount> {
  const res = await API.post<CategoryWithCount>("blog/categories/", input);
  return res.data;
}

/** Change a category's name or description. Admins only. */
export async function updateCategory(id: string, input: CategoryInput): Promise<CategoryWithCount> {
  const res = await API.patch<CategoryWithCount>(`blog/categories/${id}/`, input);
  return res.data;
}

/** Upload a picture to put inside a post. Resolves with its address. */
export async function uploadPostImage(file: File): Promise<string> {
  const data = new FormData();
  data.append("image", file);
  const res = await API.post<{ url: string }>("blog/uploads/", data);
  return res.data.url;
}

/** Delete a category. Admins only, and only when it has no posts. */
export async function deleteCategory(id: number): Promise<void> {
  await API.delete(`blog/categories/${id}/`);
}

/** Posts are sent as multipart form data so that an image can go with the text. */
function toFormData({ title, content, categoryId, status, image }: PostInput): FormData {
  const data = new FormData();
  data.append("title", title);
  data.append("content", content);
  data.append("category_id", String(categoryId));
  data.append("status", status);
  if (image) data.append("image", image);
  return data;
}

/** Publish a new post as the logged-in user. */
export async function createPost(input: PostInput): Promise<Post> {
  const res = await API.post<Post>("blog/posts/", toFormData(input));
  return res.data;
}

/** Change a post. Only its author may. */
export async function updatePost(id: string, input: PostInput): Promise<Post> {
  const res = await API.patch<Post>(`blog/posts/${id}/`, toFormData(input));
  return res.data;
}

/** Delete a post. Only its author may. */
export async function deletePost(id: string | number): Promise<void> {
  await API.delete(`blog/posts/${id}/`);
}
