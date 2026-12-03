import { Link } from "react-router-dom";
import { posts as copy } from "../../content/pages";
import { navLink } from "../../lib/ui";
import { postsInCategory, routes } from "../../routes";
import type { Category } from "../../types";

type Props = {
  categories: Category[];
  /** Name of the selected category, or "" for all. */
  active: string;
};

/** Links that filter the feed by category. */
export default function CategoryFilter({ categories, active }: Props) {
  if (categories.length === 0) return null;

  return (
    <nav aria-label="Categories">
      <ul className="flex flex-wrap gap-x-5 gap-y-1 md:flex-col md:gap-x-0">
        <li>
          <Link
            to={routes.posts}
            aria-current={active === "" ? "page" : undefined}
            className={navLink(active === "")}
          >
            {copy.allCategories}
          </Link>
        </li>
        {categories.map((c) => (
          <li key={c.id}>
            <Link
              to={postsInCategory(c.categorie_name)}
              aria-current={active === c.categorie_name ? "page" : undefined}
              className={navLink(active === c.categorie_name)}
            >
              {c.categorie_name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
