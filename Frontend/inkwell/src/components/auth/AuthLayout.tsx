import type { ReactNode } from "react";
import Container from "../ui/Container";
import RuledPaper from "../ui/RuledPaper";
import { headingXl } from "../../lib/ui";

type Props = {
  /** Page heading (the h1). */
  title: string;
  /** Large headline and supporting text shown beside the form on wide screens. */
  aside: { headline: string; text: string };
  children: ReactNode;
};

/**
 * The shared frame for log in, register and password reset: the form is a
 * manuscript page lying on ruled paper, with field labels set in the margin.
 * FormField puts its label in the margin because it sits inside this page.
 */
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

        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
          {/* A second sheet underneath, as on the landing page. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-3 translate-y-3 rotate-[1.2deg] rounded-[3px] border border-line bg-surface-2"
          />

          <section className="relative rounded-[3px] border border-t-2 border-line border-t-accent bg-surface shadow-page sm:border-t">
            {/* The orange margin rule, drawn once on load. */}
            <span
              aria-hidden="true"
              className="margin-rule absolute top-0 bottom-0 left-[9.5rem] hidden w-px bg-accent sm:block"
            />

            <div className="page-text px-6 py-8 sm:py-10 sm:pr-10 sm:pl-[11rem]">
              <h1 className={`${headingXl} !text-3xl sm:!text-4xl`}>{title}</h1>
              <div className="mt-8">{children}</div>
            </div>
          </section>
        </div>
      </Container>
    </div>
  );
}
