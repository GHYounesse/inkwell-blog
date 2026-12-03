import { useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { inputClass } from "../../lib/ui";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  /** Error message for this field. Marks the input invalid and is read out with it. */
  error?: string;
  /** Help text shown under the input. */
  hint?: string;
  /** Something placed inside the right end of the input, such as a show/hide button. */
  trailing?: ReactNode;
};

/** A labelled text input with optional hint and error. */
export default function FormField({ label, error, hint, trailing, className = "", ...input }: Props) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`relative ${className}`}>
      {/* On the manuscript page the label sits in the margin, right-aligned, level with the input. */}
      <label
        htmlFor={id}
        className="block font-sans text-sm font-medium text-ink-2 sm:absolute sm:top-0 sm:-left-36 sm:w-28 sm:pt-3 sm:text-right sm:leading-snug"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${inputClass} ${error ? "!border-error" : ""} ${trailing ? "pr-16" : ""}`}
          {...input}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>

      {hint && !error && (
        <p id={hintId} className="mt-1.5 font-sans text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 font-sans text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
