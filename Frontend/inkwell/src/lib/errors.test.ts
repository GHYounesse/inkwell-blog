import { describe, expect, it } from "vitest";
import { apiError } from "../test-utils";
import { parseApiError } from "./errors";

describe("parseApiError", () => {
  it("maps field errors to the first message", () => {
    const result = parseApiError(apiError(400, { email: ["Taken.", "Other."], username: ["Bad."] }), "fallback");
    expect(result.fields).toEqual({ email: "Taken.", username: "Bad." });
    expect(result.general).toBeUndefined();
    expect(result.status).toBe(400);
  });

  it("uses non_field_errors and detail as the general message", () => {
    expect(parseApiError(apiError(400, { non_field_errors: ["Expired."] }), "f").general).toBe("Expired.");
    expect(parseApiError(apiError(401, { detail: "No account." }), "f").general).toBe("No account.");
  });

  it("falls back when the server fails or cannot be reached", () => {
    expect(parseApiError(apiError(500, "<html>"), "fallback").general).toBe("fallback");
    expect(parseApiError(new Error("offline"), "fallback")).toEqual({ fields: {}, general: "fallback" });
  });
});
