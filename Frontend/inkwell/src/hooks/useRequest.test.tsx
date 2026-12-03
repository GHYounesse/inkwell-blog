import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useRequest } from "./useRequest";

describe("useRequest", () => {
  it("goes from loading to ready", async () => {
    const { result } = renderHook(() => useRequest(() => Promise.resolve(42), "a"));
    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current).toEqual({ status: "ready", data: 42 }));
  });

  it("reports an error", async () => {
    const { result } = renderHook(() => useRequest(() => Promise.reject(new Error("x")), "a"));
    await waitFor(() => expect(result.current.status).toBe("error"));
  });

  it("reloads when the key changes", async () => {
    const { result, rerender } = renderHook(
      ({ key }) => useRequest(() => Promise.resolve(key), key),
      { initialProps: { key: "one" } },
    );
    await waitFor(() => expect(result.current).toEqual({ status: "ready", data: "one" }));
    rerender({ key: "two" });
    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current).toEqual({ status: "ready", data: "two" }));
  });
});
