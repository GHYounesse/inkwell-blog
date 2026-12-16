import type { TextareaHTMLAttributes } from "react";
import { textareaClass } from "../../lib/ui";
import Field from "./Field";

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  hint?: string;
};

/** A labelled multi-line text box, set in the reading typeface. */
export default function TextAreaField({ label, error, hint, className = "", ...textarea }: Props) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {(control) => (
        <textarea
          {...control}
          className={`${textareaClass} ${error ? "!border-error" : ""}`}
          {...textarea}
        />
      )}
    </Field>
  );
}
