import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { deletePost } from "../../api/blog";
import { postActions as copy } from "../../content/pages";
import { useFormSubmit } from "../../hooks/useFormSubmit";
import { btnText, textLink } from "../../lib/ui";
import { editPostPath, routes } from "../../routes";
import FormError from "../auth/FormError";

/** Edit and delete for a post's author. Deleting asks to confirm first. */
export default function PostActions({ postId }: { postId: number }) {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const { submit, submitting, errors } = useFormSubmit(() => deletePost(postId), copy.failed);

  const handleDelete = async () => {
    if (await submit()) navigate(routes.posts);
  };

  if (confirming) {
    return (
      <div role="group" aria-label={copy.delete} className="font-sans text-sm">
        <p className="font-medium text-ink">{copy.confirm}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 lg:justify-end">
          <button
            type="button"
            onClick={handleDelete}
            disabled={submitting}
            className="min-h-11 font-semibold text-error underline underline-offset-4 disabled:opacity-60"
          >
            {submitting ? copy.deleting : copy.confirmYes}
          </button>
          <button type="button" onClick={() => setConfirming(false)} className={btnText}>
            {copy.confirmNo}
          </button>
        </div>
        <FormError>{errors.general}</FormError>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 font-sans text-sm lg:justify-end">
      <Link to={editPostPath(postId)} className={`${textLink} inline-flex min-h-11 items-center`}>
        {copy.edit}
      </Link>
      <button type="button" onClick={() => setConfirming(true)} className={btnText}>
        {copy.delete}
      </button>
    </div>
  );
}
