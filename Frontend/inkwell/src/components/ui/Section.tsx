import type { ReactNode } from "react";
import Container from "./Container";

const tones = {
  plain: "",
  /** A quiet band that separates sections. */
  muted: "border-y border-line bg-surface-2",
  /** Strong closing band: navy in light mode, raised surface in dark mode. */
  inverse: "bg-primary text-ink-inverse dark:bg-surface-elevated dark:text-ink",
} as const;

type Props = {
  id?: string;
  tone?: keyof typeof tones;
  children: ReactNode;
};

/** A full-width landing-page section with consistent vertical spacing. */
export default function Section({ id, tone = "plain", children }: Props) {
  return (
    <section id={id} className={tones[tone]}>
      <Container className="py-16 lg:py-20">{children}</Container>
    </section>
  );
}
