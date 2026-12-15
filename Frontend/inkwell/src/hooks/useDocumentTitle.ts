import { useEffect } from "react";
import { site } from "../content/site";

/** Sets the browser tab title while the page is shown. Pass nothing to show just the site name. */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} - ${site.name}` : site.name;
    return () => {
      document.title = site.name;
    };
  }, [title]);
}
