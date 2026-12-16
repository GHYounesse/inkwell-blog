import type { ReactNode } from "react";
import { headingXl } from "../../lib/ui";

type Props = {
  /** The page heading (the h1). */
  title: string;
  children: ReactNode;
};

/**
 * A manuscript page: a sheet with a second sheet under it, an orange margin rule
 * drawn on load, and the content set to the right of the margin. Field labels
 * (see Field) sit in the margin on wider screens.
 */
export default function Sheet({ title, children }: Props) {
  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-3 translate-y-3 rotate-[1.2deg] rounded-[3px] border border-line bg-surface-2"
      />

      <section className="relative rounded-[3px] border border-t-2 border-line border-t-accent bg-surface shadow-page sm:border-t">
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
  );
}
