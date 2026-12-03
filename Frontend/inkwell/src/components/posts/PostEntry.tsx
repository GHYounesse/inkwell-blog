import type { Post } from "../../types";
import CategoryLink from "../ui/CategoryLink";
import PostMeta from "../ui/PostMeta";

/** One post in the feed: text on the left, details in the margin on the right. */
export default function PostEntry({ post }: { post: Post }) {
  return (
    <li className="grid gap-x-8 gap-y-3 border-t border-line py-7 sm:grid-cols-[1fr_10rem]">
      <article className="min-w-0">
        {post.categorie && <CategoryLink name={post.categorie.categorie_name} />}
        <h2 className="mt-1 text-2xl leading-snug font-bold text-ink">{post.title}</h2>
        <p className="mt-2 line-clamp-3 max-w-[62ch] font-serif leading-relaxed text-ink-2">
          {post.content}
        </p>
      </article>

      <PostMeta
        author={post.author.username}
        date={post.date_posted}
        likes={post.total_likes}
        comments={post.comments?.length ?? 0}
        className="space-y-0.5 sm:text-right"
      />
    </li>
  );
}
