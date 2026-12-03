import { getLanding } from "../api/blog";
import { useRequest } from "./useRequest";

/** Public landing-page data (trending posts, categories, site counts). */
export function useLanding() {
  return useRequest(getLanding, "landing");
}
