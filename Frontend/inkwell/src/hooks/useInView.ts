import { useEffect, useRef, useState } from "react";

/** True once the element has scrolled into view. It stays true afterwards. */
export function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  // Without IntersectionObserver (old browsers, jsdom) show everything straight away.
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === "undefined");

  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [seen]);

  return [ref, seen] as const;
}
