import { posts as copy } from "../../content/pages";
import { btnQuiet } from "../../lib/ui";

type Props = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

/** Newer / older buttons. Renders nothing when everything fits on one page. */
export default function Pagination({ page, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null;

  const disabled = "disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-between gap-4">
      <button
        type="button"
        className={`${btnQuiet} ${disabled}`}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        {copy.newer}
      </button>
      <span className="font-sans text-sm text-muted">{copy.pageOf(page, totalPages)}</span>
      <button
        type="button"
        className={`${btnQuiet} ${disabled}`}
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        {copy.older}
      </button>
    </nav>
  );
}
