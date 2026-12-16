import { useId } from "react";
import type { ReactNode } from "react";

/** Props to spread onto the control so the label, hint and error are tied to it. */
export type FieldControlProps = {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

type Props = {
  label: string;
  /** Error message for this field. Marks the control invalid and is read out with it. */
  error?: string;
  /** Help text shown under the control. */
  hint?: string;
  className?: string;
  children: (control: FieldControlProps) => ReactNode;
};

/**
 * Label, hint and error around any form control. On the manuscript page the
 * label sits in the margin, right-aligned and level with the control; on a
 * phone it sits above.
 */
export default function Field({ label, error, hint, className = "", children }: Props) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && !error && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`relative ${className}`}>
      <label
        htmlFor={id}
        className="block font-sans text-sm font-medium text-ink-2 sm:absolute sm:top-0 sm:-left-36 sm:w-28 sm:pt-3 sm:text-right sm:leading-snug"
      >
        {label}
      </label>

      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
      })}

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
