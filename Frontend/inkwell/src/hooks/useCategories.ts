import { getCategories } from "../api/blog";
import { useRequest } from "./useRequest";

/** Every category, for pickers. */
export function useCategories() {
  return useRequest(getCategories, "categories");
}
