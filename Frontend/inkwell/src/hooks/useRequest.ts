import { useEffect, useRef, useState } from "react";

export type RequestState<T> =
  | { status: "loading" }
  | { status: "error"; error: unknown }
  | { status: "ready"; data: T };

/**
 * Runs `fetcher` and reports loading / error / ready.
 *
 * `key` identifies the request: when it changes the request runs again and the
 * state goes back to "loading". Put everything the fetcher depends on in the key.
 */
export function useRequest<T>(fetcher: () => Promise<T>, key: string): RequestState<T> {
  const [result, setResult] = useState<{ key: string; state: RequestState<T> } | null>(null);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    let cancelled = false;

    fetcherRef
      .current()
      .then((data) => {
        if (!cancelled) setResult({ key, state: { status: "ready", data } });
      })
      .catch((error: unknown) => {
        if (!cancelled) setResult({ key, state: { status: "error", error } });
      });

    return () => {
      cancelled = true;
    };
  }, [key]);

  return result?.key === key ? result.state : { status: "loading" };
}
