import { getPosts } from "../api/blog";
import { useRequest } from "./useRequest";

/** One page of posts, refetched whenever the category or page changes. */
export function usePosts(category: string, page: number) {
  return useRequest(() => getPosts({ page, category }), `${category}|${page}`);
}
