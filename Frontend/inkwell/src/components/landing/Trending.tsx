import { Link } from "react-router-dom";
import { useInView } from "../../hooks/useInView";
import { landing } from "../../content/landing";
import { emphasisLink, headingXl } from "../../lib/ui";
import { postPath, routes } from "../../routes";
import type { LandingPost } from "../../types";
import CategoryLink from "../ui/CategoryLink";
import PostMeta from "../ui/PostMeta";
import Section from "../ui/Section";
import StatusMessage from "../ui/StatusMessage";

type Props = {
  status: "loading" | "error" | "ready";
  posts: LandingPost[];
};

const { title, intro, browseAll, empty, error } = landing.trending;

/** Column layout shared by real rows and loading rows, so they line up. */
const rowLayout = "draw-rule-x grid gap-x-6 gap-y-3 py-8 sm:grid-cols-[4.5rem_1fr_11rem]";

/** Trending is a ranking by likes, so the numerals here are real information. */
function Row({ post, rank }: { post: LandingPost; rank: number }) {
  const [ref, seen] = useInView<HTMLLIElement>();

  return (
    <li
      ref={ref}
      data-seen={seen}
      className={`${rowLayout} group relative`}
    >
      <span
        aria-label={`Number ${rank}`}
        className="font-serif text-5xl leading-none font-light text-muted transition-colors duration-300 group-hover:text-accent-ink sm:text-6xl"
      >
        {rank}
      </span>

      <div className="flex gap-5">
        <div className="min-w-0 flex-1">
          <div className="relative z-10 w-fit">
            <CategoryLink name={post.category} slug={post.category_slug} />
          </div>
          <h3 className="mt-1 text-2xl leading-snug font-bold text-ink sm:text-[1.75rem]">
            <Link to={postPath(post.id)} className="after:absolute after:inset-0">
              <span className="hover-underline">{post.title}</span>
            </Link>
          </h3>
          <p className="mt-2 max-w-[62ch] font-serif leading-relaxed text-ink-2">{post.excerpt}</p>
        </div>

        {post.image && (
          <img
            src={post.image}
            alt=""
            loading="lazy"
            className="hidden size-28 shrink-0 rounded-[3px] object-cover sm:block"
          />
        )}
      </div>

      <PostMeta
        author={post.author.username}
        date={post.published_at}
        likes={post.total_likes}
        comments={post.comments_count}
        className="space-y-1 sm:text-right"
      />
    </li>
  );
}

function SkeletonRow() {
  const bar = "rounded bg-surface-2";
  return (
    <li aria-hidden="true" className={`${rowLayout} animate-pulse`}>
      <div className={`h-12 w-8 ${bar}`} />
      <div className="space-y-3">
        <div className={`h-3 w-20 ${bar}`} />
        <div className={`h-6 w-2/3 ${bar}`} />
        <div className={`h-4 w-full max-w-md ${bar}`} />
      </div>
      <div className={`h-12 ${bar}`} />
    </li>
  );
}

export default function Trending({ status, posts }: Props) {
  return (
    <Section id="trending">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <h2 className={headingXl}>{title}</h2>
        <p className="max-w-sm font-serif text-ink-2">{intro}</p>
      </div>

      <ol className="mt-10 border-b border-line">
        {status === "loading" && [0, 1, 2].map((i) => <SkeletonRow key={i} />)}
        {status === "ready" && posts.map((p, i) => <Row key={p.id} post={p} rank={i + 1} />)}
      </ol>

      {status === "error" && (
        <StatusMessage kind="error" className="mt-8">
          {error}
        </StatusMessage>
      )}

      {status === "ready" && posts.length === 0 && (
        <StatusMessage className="mt-8">{empty}</StatusMessage>
      )}

      {status === "ready" && posts.length > 0 && (
        <p className="mt-8">
          <Link to={routes.posts} className={emphasisLink}>
            {browseAll}
          </Link>
        </p>
      )}
    </Section>
  );
}
