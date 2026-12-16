import { Link } from "react-router-dom";
import { postsInCategory } from "../../routes";

/** A category name that links to the posts page filtered by it. */
export default function CategoryLink({ name, slug }: { name: string; slug: string }) {
  return (
    <Link
      to={postsInCategory(slug)}
      className="text-sm font-semibold text-accent-ink hover:underline"
    >
      {name}
    </Link>
  );
}
