import { useState } from "react";
import { noErrors, parseApiError } from "../lib/errors";
import type { FormErrors } from "../lib/errors";

/**
 * Runs a form's async action and tracks whether it is running and what went wrong.
 * `submit` resolves to true on success, so the page decides what happens next.
 */
export function useFormSubmit(action: () => Promise<void>, fallbackError: string) {
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>(noErrors);

  const submit = async (): Promise<boolean> => {
    setSubmitting(true);
    setErrors(noErrors);
    try {
      await action();
      setSubmitting(false);
      return true;
    } catch (error) {
      setErrors(parseApiError(error, fallbackError));
      setSubmitting(false);
      return false;
    }
  };

  return { submit, submitting, errors };
}
