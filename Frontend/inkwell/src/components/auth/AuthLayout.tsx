import type { ReactNode } from "react";
import Container from "../ui/Container";
import RuledPaper from "../ui/RuledPaper";
import Sheet from "../ui/Sheet";

type Props = {
  /** Page heading (the h1). */
  title: string;
  /** Large headline and supporting text shown beside the form on wide screens. */
  aside: { headline: string; text: string };
  children: ReactNode;
};

/** The shared frame for log in, register and password reset: a form on a manuscript page. */
export default function AuthLayout({ title, aside, children }: Props) {
  return (
    <div className="relative overflow-x-clip">
      <RuledPaper />

      <Container
        width="narrow"
        className="relative grid gap-14 py-12 lg:grid-cols-[1fr_1.25fr] lg:items-center lg:py-20"
      >
        <aside className="hidden lg:block">
          <p className="max-w-[12ch] font-serif text-6xl leading-[1.02] font-extrabold tracking-tight text-ink">
            {aside.headline}
          </p>
          <p className="mt-6 max-w-[32ch] font-serif text-lg leading-relaxed text-ink-2">
            {aside.text}
          </p>
        </aside>

        <Sheet title={title}>{children}</Sheet>
      </Container>
    </div>
  );
}
