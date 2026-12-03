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
            className="group relative grid gap-x-10 gap-y-1 border-t border-line py-6 md:grid-cols-[18rem_1fr]"
          >
            {/* Margin bar that grows down the row while it is hovered. */}
            <span
              aria-hidden="true"
              className="absolute top-6 bottom-6 left-0 w-0.5 origin-top scale-y-0 bg-accent transition-transform duration-300 group-hover:scale-y-100 motion-reduce:transition-none"
            />
            <dt className="font-serif text-2xl font-semibold text-ink transition-transform duration-300 group-hover:translate-x-3 motion-reduce:transition-none">
              {term}
            </dt>
            <dd className="max-w-[52ch] font-serif leading-relaxed text-ink-2">{text}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
