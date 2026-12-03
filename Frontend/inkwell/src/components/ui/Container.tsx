import type { ReactNode } from "react";

const widths = {
  /** Landing page, header and footer. */
  wide: "max-w-6xl",
  /** Reading pages such as the posts feed. */
  narrow: "max-w-5xl",
} as const;

type Props = {
  width?: keyof typeof widths;
  className?: string;
  children: ReactNode;
};

/** The one place that sets page width and side gutters. */
export default function Container({ width = "wide", className = "", children }: Props) {
  return (
    <div className={`mx-auto w-full px-4 ${widths[width]} ${className}`}>{children}</div>
  );
}
