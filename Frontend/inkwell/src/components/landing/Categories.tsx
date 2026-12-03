import { Link } from "react-router-dom";
import { landing } from "../../content/landing";
import { headingXl } from "../../lib/ui";
import { postsInCategory } from "../../routes";
import type { LandingCategory } from "../../types";
import Section from "../ui/Section";

type Props = { categories: LandingCategory[] };

/** Set like the index at the back of a book: topic names with their post counts. */
export default function Categories({ categories }: Props) {
  if (categories.length === 0) return null;

  return (
    <Section id="topics" tone="muted">
      <h2 className={headingXl}>{landing.topics.title}</h2>

      <ul className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
        {categories.map((c) => (
          <li key={c.id}>
            <Link
              to={postsInCategory(c.categorie_name)}
              className="font-serif text-3xl font-semibold text-ink underline decoration-line-strong decoration-2 underline-offset-[6px] transition-colors hover:decoration-accent sm:text-4xl"
            >
              {c.categorie_name}
              <sup className="ml-1.5 font-sans text-sm font-medium text-muted no-underline">
                <span className="sr-only">, </span>
                {c.post_count}
                <span className="sr-only"> {c.post_count === 1 ? "post" : "posts"}</span>
              </sup>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
