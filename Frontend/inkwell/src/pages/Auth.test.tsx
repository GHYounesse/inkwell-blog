import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { forgotPassword, login, register, resetPassword } from "../content/pages";
import { apiError, renderPage } from "../test-utils";
import ForgotPassword from "./ForgotPassword";
import Login from "./Login";
import Register from "./Register";
import ResetPassword from "./ResetPassword";

// Plain functions rather than vi.fn: vitest leaves an unhandled rejection behind for rejected mocks.
const api = vi.hoisted(() => {
  type Call = (...args: unknown[]) => Promise<void>;
  const ok: Call = () => Promise.resolve();
  return { registerUser: ok, requestPasswordReset: ok, confirmPasswordReset: ok };
});
vi.mock("../api/auth", () => ({
  registerUser: (...a: unknown[]) => api.registerUser(...a),
  requestPasswordReset: (...a: unknown[]) => api.requestPasswordReset(...a),
  confirmPasswordReset: (...a: unknown[]) => api.confirmPasswordReset(...a),
}));

const type = (label: string | RegExp, text: string) =>
  userEvent.type(screen.getByLabelText(label), text);
const click = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  api.registerUser = () => Promise.resolve();
  api.requestPasswordReset = () => Promise.resolve();
  api.confirmPasswordReset = () => Promise.resolve();
});

describe("Login", () => {
  it("logs in and goes home", async () => {
    const calls: string[][] = [];
    renderPage(<Login />, {
      url: "/login",
      path: "/login",
      auth: { login: async (u, p) => void calls.push([u, p]) },
    });
    await type(login.username, "ada");
    await type(login.password, "secret");
    await click(login.submit);
    expect(calls).toEqual([["ada", "secret"]]);
    expect(await screen.findByText("elsewhere")).toBeInTheDocument();
  });

  it("returns to the page the visitor was heading for", async () => {
    renderPage(<Login />, {
      url: "/login",
      path: "/login",
      state: { from: "/posts/new" },
      auth: { login: async () => {} },
    });
    await type(login.username, "ada");
    await type(login.password, "secret");
    await click(login.submit);
    expect(await screen.findByText("elsewhere")).toBeInTheDocument();
    expect(screen.getByTestId("path")).toHaveTextContent("/posts/new");
  });

  it("explains a wrong password", async () => {
    renderPage(<Login />, {
      url: "/login",
      path: "/login",
      auth: { login: () => Promise.reject(apiError(401, { detail: "No active account" })) },
    });
    await type(login.username, "ada");
    await type(login.password, "wrong");
    await click(login.submit);
    expect(await screen.findByRole("alert")).toHaveTextContent(login.invalid);
  });

  it("can show the password", async () => {
    renderPage(<Login />, { url: "/login", path: "/login" });
    expect(screen.getByLabelText(login.password)).toHaveAttribute("type", "password");
    await click("Show");
    expect(screen.getByLabelText(login.password)).toHaveAttribute("type", "text");
  });
});

describe("Register", () => {
  it("creates the account, logs in and goes home", async () => {
    const created: unknown[] = [];
    const logins: string[][] = [];
    api.registerUser = async (input) => void created.push(input);
    renderPage(<Register />, {
      url: "/register",
      path: "/register",
      auth: { login: async (u, p) => void logins.push([u, p]) },
    });
    await type(register.username, "ada");
    await type(register.email, "ada@example.com");
    await type(register.password, "Correct-horse-9");
    await click(register.submit);

    expect(created).toEqual([{ username: "ada", email: "ada@example.com", password: "Correct-horse-9" }]);
    expect(logins).toEqual([["ada", "Correct-horse-9"]]);
    expect(await screen.findByText("elsewhere")).toBeInTheDocument();
  });

  it("shows each field's error next to its field", async () => {
    api.registerUser = () =>
      Promise.reject(apiError(400, { email: ["A user with that email already exists."], password: ["Too short."] }));
    renderPage(<Register />, { url: "/register", path: "/register" });
    await type(register.username, "ada");
    await type(register.email, "ada@example.com");
    await type(register.password, "x");
    await click(register.submit);

    expect(await screen.findByText("A user with that email already exists.")).toBeInTheDocument();
    expect(screen.getByLabelText(register.email)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText(register.password)).toHaveAccessibleDescription("Too short.");
  });

  it("redirects someone who is already logged in", () => {
    renderPage(<Register />, { url: "/register", path: "/register", auth: { isAuthenticated: true } });
    expect(screen.getByText("elsewhere")).toBeInTheDocument();
  });
});

describe("ForgotPassword", () => {
  it("confirms where the email was sent", async () => {
    const sent: unknown[] = [];
    api.requestPasswordReset = async (email) => void sent.push(email);
    renderPage(<ForgotPassword />, { url: "/forgot-password", path: "/forgot-password" });
    await type(forgotPassword.email, "ada@example.com");
    await click(forgotPassword.submit);

    expect(sent).toEqual(["ada@example.com"]);
    expect(await screen.findByText(forgotPassword.sent("ada@example.com"))).toBeInTheDocument();
  });
});

describe("ResetPassword", () => {
  const at = { url: "/reset-password/abc/tok", path: "/reset-password/:uid/:token" };

  it("sends the uid, token and new password, then offers to log in", async () => {
    const calls: unknown[][] = [];
    api.confirmPasswordReset = async (...a) => void calls.push(a);
    renderPage(<ResetPassword />, at);
    await type(resetPassword.password, "Another-pass-7");
    await type(resetPassword.confirm, "Another-pass-7");
    await click(resetPassword.submit);

    expect(calls).toEqual([["abc", "tok", "Another-pass-7"]]);
    expect(await screen.findByText(resetPassword.done)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: resetPassword.logIn })).toBeInTheDocument();
  });

  it("does not send anything when the passwords differ", async () => {
    let called = false;
    api.confirmPasswordReset = async () => void (called = true);
    renderPage(<ResetPassword />, at);
    await type(resetPassword.password, "Another-pass-7");
    await type(resetPassword.confirm, "different");
    await click(resetPassword.submit);

    expect(await screen.findByText(resetPassword.mismatch)).toBeInTheDocument();
    expect(called).toBe(false);
  });

  it("offers a new link when the old one is bad", async () => {
    api.confirmPasswordReset = () =>
      Promise.reject(apiError(400, { non_field_errors: ["Invalid or expired token"] }));
    renderPage(<ResetPassword />, at);
    await type(resetPassword.password, "Another-pass-7");
    await type(resetPassword.confirm, "Another-pass-7");
    await click(resetPassword.submit);

    expect(await screen.findByText(/expired or was already used/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: resetPassword.requestNew })).toBeInTheDocument();
  });
});
