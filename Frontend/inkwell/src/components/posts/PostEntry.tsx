import { Link } from "react-router-dom";
import { postPage as copy } from "../../content/pages";
import { excerpt } from "../../lib/text";
import { postPath } from "../../routes";
import type { Post } from "../../types";
import CategoryLink from "../ui/CategoryLink";
import PostMeta from "../ui/PostMeta";

/** One post in the feed: text and image on the left, details in the margin on the right. */
export default function PostEntry({ post }: { post: Post }) {
  return (
    <li className="group relative grid gap-x-8 gap-y-3 border-t border-line py-8 sm:grid-cols-[1fr_10rem]">
      <article className="flex min-w-0 gap-5">
        <div className="min-w-0 flex-1">
          <div className="relative z-10 flex w-fit items-baseline gap-3">
            {post.category && <CategoryLink name={post.category.name} slug={post.category.slug} />}
            {post.status === "draft" && (
              <span className="font-sans text-sm font-semibold text-muted">{copy.draftBadge}</span>
            )}
          </div>
          <h2 className="mt-1 text-2xl leading-snug font-bold text-ink sm:text-[1.75rem]">
            <Link to={postPath(post.id)} className="after:absolute after:inset-0 focus-visible:outline-offset-4">
              <span className="hover-underline">{post.title}</span>
            </Link>
          </h2>
          <p className="mt-2 max-w-[62ch] font-serif leading-relaxed text-ink-2">
            {excerpt(post.content)}
          </p>
        </div>

        {post.image && (
          <img
            src={post.image}
            alt=""
            loading="lazy"
            className="hidden size-28 shrink-0 rounded-[3px] object-cover sm:block"
          />
        )}
      </article>

      <PostMeta
        author={post.author.username}
        date={post.published_at ?? undefined}
        likes={post.total_likes}
        comments={post.comments?.length ?? 0}
        className="space-y-0.5 sm:text-right"
      />
    </li>
  );
}
