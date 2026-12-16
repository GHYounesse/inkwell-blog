import { getPosts } from "../api/blog";
import type { PostStatus } from "../types";
import { useRequest } from "./useRequest";

/** One page of posts, refetched whenever the category (slug), status or page changes. */
export function usePosts(category: string, page: number, status?: PostStatus) {
  return useRequest(() => getPosts({ page, category, status }), `${category}|${page}|${status ?? ""}`);
}
