import { getCategory } from "../api/blog";
import { useRequest } from "./useRequest";

/** One category, refetched when the id changes. */
export function useCategory(id: string) {
  return useRequest(() => getCategory(id), `category|${id}`);
}
