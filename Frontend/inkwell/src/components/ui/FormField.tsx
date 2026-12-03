import type { InputHTMLAttributes } from "react";
import { inputClass } from "../../lib/ui";

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string };

/** A labelled text input. */
export default function FormField({ label, className = "", ...input }: Props) {
  return (
    <label className={`block font-sans text-sm font-medium text-ink-2 ${className}`}>
      {label}
      <input className={inputClass} {...input} />
    </label>
  );
}
