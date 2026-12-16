import { useState } from "react";
import { Link } from "react-router-dom";
import { deleteCategory } from "../../api/blog";
import { categoriesPage as copy } from "../../content/pages";
import { useFormSubmit } from "../../hooks/useFormSubmit";
import { count } from "../../lib/format";
import { btnText, textLink } from "../../lib/ui";
import { editCategoryPath, postsInCategory } from "../../routes";
import type { CategoryWithCount } from "../../types";
import FormError from "../auth/FormError";

type Props = {
  category: CategoryWithCount;
  /** Admins get rename and delete. */
  canManage: boolean;
  onDeleted: (id: number) => void;
};

/** One line of the contents list: the name, a dotted leader, and how many posts it holds. */
export default function CategoryRow({ category, canManage, onDeleted }: Props) {
  const [confirming, setConfirming] = useState(false);
  const { submit, submitting, errors } = useFormSubmit(
    () => deleteCategory(category.id),
    copy.deleteFailed,
  );

  const handleDelete = async () => {
    if (await submit()) onDeleted(category.id);
  };

  return (
    <li className="border-t border-line py-4">
      <div className="flex items-baseline gap-3">
        <Link
          to={postsInCategory(category.slug)}
          className="font-serif text-xl font-semibold text-ink hover-underline"
        >
          {category.name}
        </Link>
        <span aria-hidden="true" className="min-w-6 flex-1 border-b border-dotted border-line-strong" />
        <span className="font-sans text-sm text-muted">{count(category.post_count, "post")}</span>
      </div>

      {category.description && (
        <p className="mt-1 max-w-[60ch] font-serif text-ink-2">{category.description}</p>
      )}

      {canManage && !confirming && (
        <div className="mt-1 flex flex-wrap items-center gap-x-4 font-sans text-sm">
          <Link
            to={editCategoryPath(category.id)}
            aria-label={`${copy.rename} ${category.name}`}
            className={`${textLink} inline-flex min-h-11 items-center`}
          >
            {copy.rename}
          </Link>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label={`${copy.delete} ${category.name}`}
            className={btnText}
          >
            {copy.delete}
          </button>
        </div>
      )}

      {canManage && confirming && (
        <div role="group" aria-label={`${copy.delete} ${category.name}`} className="mt-2 font-sans text-sm">
          <p className="font-medium text-ink">{copy.confirm(category.name)}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-4">
            <button
              type="button"
              onClick={handleDelete}
              disabled={submitting}
              className="min-h-11 font-semibold text-error underline underline-offset-4 disabled:opacity-60"
            >
              {submitting ? copy.deleting : copy.confirmYes}
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirming(false);
              }}
              className={btnText}
            >
              {copy.confirmNo}
            </button>
          </div>
          <FormError>{errors.general}</FormError>
        </div>
      )}
    </li>
  );
}
