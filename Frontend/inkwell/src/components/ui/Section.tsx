import type { ReactNode } from "react";
import Container from "./Container";

const tones = {
  plain: "",
  /** A quiet band that separates sections. */
  muted: "border-y border-line bg-surface-2",
  /** Strong closing band: navy in light mode, raised surface in dark mode. */
  inverse: "relative overflow-hidden bg-primary text-ink-inverse dark:bg-surface-elevated dark:text-ink",
} as const;

type Props = {
  id?: string;
  /** Decoration drawn behind the content. */
  background?: ReactNode;
  tone?: keyof typeof tones;
  children: ReactNode;
};

/** A full-width landing-page section with consistent vertical spacing. */
export default function Section({ id, tone = "plain", background, children }: Props) {
  return (
    <section id={id} className={`relative ${tones[tone]}`}>
      {background}
      <Container className="relative py-16 lg:py-20">{children}</Container>
    </section>
  );
}
