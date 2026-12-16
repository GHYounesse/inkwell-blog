import { AxiosError } from "axios";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext } from "./contexts/AuthContext";
import Elsewhere from "./test-elsewhere";

type AuthValue = {
  login: (u: string, p: string) => Promise<void>;
  isAuthenticated: boolean;
  username: string | null;
  isStaff: boolean;
};

/** Renders a page at `url`, matched against `path`, with a fake auth context. */
export function renderPage(
  page: ReactElement,
  {
    url = "/",
    path = "*",
    auth,
    state,
  }: { url?: string; path?: string; auth?: Partial<AuthValue>; state?: unknown } = {},
) {
  const value = {
    login: async () => {},
    logout: () => {},
    isAuthenticated: false,
    username: null,
    isStaff: false,
    ...auth,
  };
  return render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={[{ pathname: url, state }]}>
        <Routes>
          <Route path={path} element={page} />
          <Route path="*" element={<Elsewhere />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

/** An error shaped like a failed API response. */
export function apiError(status: number, data: unknown) {
  return new AxiosError("failed", "ERR_BAD_REQUEST", undefined, undefined, {
    status,
    data,
    statusText: "",
    headers: {},
    config: {} as never,
  });
}
