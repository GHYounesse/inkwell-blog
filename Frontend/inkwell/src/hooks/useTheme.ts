import { useCallback, useEffect, useState } from "react";
import { THEME_STORAGE_KEY } from "../config";

export type Theme = "light" | "dark";

/** Reads the theme applied by the inline script in index.html (falls back to system preference). */
function currentTheme(): Theme {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light" || attr === "dark") return attr;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        /* storage unavailable (private mode) - theme still applies for this session */
      }
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}
