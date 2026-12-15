import { getPost } from "../api/blog";
import { useRequest } from "./useRequest";

/** One post, refetched when the id changes. */
export function usePost(id: string) {
  return useRequest(() => getPost(id), `post|${id}`);
}
