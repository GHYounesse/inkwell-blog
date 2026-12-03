import { isAxiosError } from "axios";

export type FormErrors = {
  /** One message per field name, as sent by the API. */
  fields: Record<string, string>;
  /** A problem with the form as a whole (wrong credentials, expired link, network down). */
  general?: string;
  /** HTTP status of the failed request, when there was a response. */
  status?: number;
};

export const noErrors: FormErrors = { fields: {} };

const first = (value: unknown): string | undefined =>
  Array.isArray(value) ? String(value[0]) : typeof value === "string" ? value : undefined;

/**
 * Turns a failed request into messages a form can show.
 * Django REST Framework answers 400 with `{ field: ["message"] }`, and uses
 * `non_field_errors` or `detail` for problems that belong to no single field.
 */
export function parseApiError(error: unknown, fallback: string): FormErrors {
  if (!isAxiosError(error) || !error.response) return { fields: {}, general: fallback };

  const { status, data } = error.response;
  if (status >= 500 || typeof data !== "object" || data === null) {
    return { fields: {}, general: fallback, status };
  }

  const fields: Record<string, string> = {};
  let general: string | undefined;

  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    const message = first(value);
    if (!message) continue;
    if (key === "non_field_errors" || key === "detail") general ??= message;
    else fields[key] = message;
  }

  if (!general && Object.keys(fields).length === 0) general = fallback;
  return { fields, general, status };
}
