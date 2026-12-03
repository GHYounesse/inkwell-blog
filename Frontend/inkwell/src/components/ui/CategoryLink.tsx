import { Link } from "react-router-dom";
import { postsInCategory } from "../../routes";

/** A category name that links to the posts page filtered by it. */
export default function CategoryLink({ name }: { name: string }) {
  return (
    <Link
      to={postsInCategory(name)}
      className="text-sm font-semibold text-accent-ink hover:underline"
    >
      {name}
    </Link>
  );
}
