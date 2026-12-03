import type { ReactNode } from "react";

type Props = {
  /** "error" is announced to screen readers immediately; "info" politely. */
  kind?: "info" | "error";
  className?: string;
  children: ReactNode;
};

/** Loading, empty and error messages share one look and the right ARIA role. */
export default function StatusMessage({ kind = "info", className = "", children }: Props) {
  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={`font-serif text-ink-2 ${className}`}
    >
      {children}
    </p>
  );
}
