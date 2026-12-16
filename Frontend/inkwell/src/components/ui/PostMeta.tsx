import { count, formatDate } from "../../lib/format";

type Props = {
  author: string;
  /** ISO date string. */
  date?: string;
  likes: number;
  comments: number;
  /** How many times the post was read. */
  views?: number;
  /** For example "4 min read". Shown on the post page. */
  readingTime?: string;
  className?: string;
};

/** A post's author, date and reaction counts: the "margin notes" next to a post. */
export default function PostMeta({
  author,
  date,
  likes,
  comments,
  views,
  readingTime,
  className = "",
}: Props) {
  return (
    <dl className={`font-sans text-sm leading-snug text-muted ${className}`}>
      <dt className="sr-only">Author</dt>
      <dd className="font-medium text-ink-2">{author}</dd>
      {date && (
        <>
          <dt className="sr-only">Published</dt>
          <dd>{formatDate(date)}</dd>
        </>
      )}
      {readingTime && (
        <>
          <dt className="sr-only">Reading time</dt>
          <dd>{readingTime}</dd>
        </>
      )}
      <dt className="sr-only">Reactions</dt>
      <dd>{count(likes, "like")}</dd>
      <dd>{count(comments, "comment")}</dd>
      {views !== undefined && <dd>{count(views, "view")}</dd>}
    </dl>
  );
}
