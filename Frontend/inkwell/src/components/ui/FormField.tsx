import type { InputHTMLAttributes, ReactNode } from "react";
import { inputClass } from "../../lib/ui";
import Field from "./Field";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
  /** Something placed inside the right end of the input, such as a show/hide button. */
  trailing?: ReactNode;
};

/** A labelled text input with optional hint and error. */
export default function FormField({ label, error, hint, trailing, className = "", ...input }: Props) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {(control) => (
        <div className="relative">
          <input
            {...control}
            className={`${inputClass} ${error ? "!border-error" : ""} ${trailing ? "pr-16" : ""}`}
            {...input}
          />
          {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
        </div>
      )}
    </Field>
  );
}
