import { landing } from "../../content/landing";
import { headingXl } from "../../lib/ui";
import Section from "../ui/Section";

const { title, items } = landing.actions;

/** What you can do on Inkwell, as a plain list of verbs. */
export default function Features() {
  return (
    <Section id="features">
      <h2 className={headingXl}>{title}</h2>

      <dl className="mt-10 border-b border-line">
        {items.map(({ term, text }) => (
          <div
            key={term}
            className="grid gap-x-10 gap-y-1 border-t border-line py-6 md:grid-cols-[18rem_1fr]"
          >
            <dt className="font-serif text-2xl font-semibold text-ink">{term}</dt>
            <dd className="max-w-[52ch] font-serif leading-relaxed text-ink-2">{text}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
