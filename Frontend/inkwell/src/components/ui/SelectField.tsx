import type { SelectHTMLAttributes } from "react";
import { inputClass } from "../../lib/ui";
import Field from "./Field";

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  hint?: string;
};

/** A labelled drop-down. Pass the <option>s as children. */
export default function SelectField({ label, error, hint, className = "", children, ...select }: Props) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {(control) => (
        <select {...control} className={`${inputClass} ${error ? "!border-error" : ""}`} {...select}>
          {children}
        </select>
      )}
    </Field>
  );
}
