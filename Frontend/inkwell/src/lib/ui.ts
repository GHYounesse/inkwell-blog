/**
 * Shared Tailwind class strings, so the same control looks the same everywhere.
 * Change one here to restyle it across the whole app.
 */

const button =
  "inline-flex items-center justify-center rounded-md px-5 py-2.5 font-sans text-[0.95rem] font-semibold whitespace-nowrap transition-colors";

/** Brand orange with dark text (white on #F97316 fails contrast; slate-900 passes). */
export const btnPrimary = `${button} bg-accent text-slate-900 hover:bg-accent-hover`;

export const btnQuiet = `${button} border border-line-strong text-ink hover:border-ink`;

/** Header-sized primary button, still 44px tall for touch. */
export const btnPrimarySmall = `${btnPrimary} !min-h-11 !px-4 !py-1.5 !text-sm`;

/** A button that looks like a quiet text link, for secondary actions such as Log out. */
export const btnText =
  "inline-flex min-h-11 items-center text-[0.95rem] font-medium text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink hover:decoration-accent";

/** Plain text link, underlined in a quiet colour. */
export const textLink =
  "font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-accent";

/** Bold link with an orange underline, for the one next step on a section. */
export const emphasisLink =
  "font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent-ink";

/** Navigation link: underlined in orange while it is the current page. */
export function navLink(isActive: boolean): string {
  return `inline-flex min-h-11 items-center text-[0.95rem] font-medium underline-offset-[10px] transition-colors hover:text-ink ${
    isActive ? "text-ink underline decoration-accent decoration-2" : "text-ink-2 no-underline"
  }`;
}

export const inputClass =
  "block w-full rounded-none border-0 border-b border-line-strong bg-transparent px-0 py-2.5 font-sans text-base text-ink transition-colors focus:border-accent";

/** A multi-line box for writing. Boxed rather than underlined, since it holds paragraphs. */
export const textareaClass =
  "block w-full resize-y rounded-[3px] border border-line-strong bg-transparent px-3.5 py-3 font-serif text-[1.05rem] leading-[1.75] text-ink transition-colors focus:border-accent";

/** The line under "Already have an account?"-style switches between auth pages. */
export const authSwitch = "mt-8 border-t border-line pt-5 font-serif text-ink-2";

/** Large section / page headings. */
export const headingXl = "text-4xl font-bold text-ink sm:text-5xl";
