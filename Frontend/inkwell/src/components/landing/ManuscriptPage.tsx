import { Link } from "react-router-dom";
import { landing } from "../../content/landing";
import { emphasisLink } from "../../lib/ui";
import { postPath, postsInCategory } from "../../routes";
import type { LandingPost } from "../../types";
import CategoryLink from "../ui/CategoryLink";
import PostMeta from "../ui/PostMeta";

type Props = {
  status: "loading" | "error" | "ready";
  /** The post to feature. Without one, the page invites the reader to write. */
  post?: LandingPost;
};

const { emptyPage, errorText, moreFrom } = landing.hero;

/** Grey placeholder bar shown while loading. */
const bar = "animate-pulse rounded bg-surface-2";

function Skeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className={`h-9 w-3/4 ${bar}`} />
      <div className={`h-4 w-full ${bar}`} />
      <div className={`h-4 w-5/6 ${bar}`} />
      <div className={`h-4 w-2/3 ${bar}`} />
    </div>
  );
}

/** A post typeset as a manuscript page, with its details in the margin. */
export default function ManuscriptPage({ status, post }: Props) {
  const loading = status === "loading";

  const body = post
    ? post.excerpt
    : status === "error"
      ? errorText
      : emptyPage.text;

  return (
    <div className="group relative">
      {/* A second sheet underneath, so it reads as a stack of pages. It fans out on hover. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-3 translate-y-3 rotate-[1.2deg] rounded-[3px] border border-line bg-surface-2 transition-transform duration-500 ease-out group-hover:translate-x-5 group-hover:translate-y-4 group-hover:rotate-[2.6deg] motion-reduce:transition-none"
      />

      {/* Keyed so that turning to another post replays the margin rule and text animations. */}
      <article
        key={post?.id ?? status}
        className="relative overflow-hidden rounded-[3px] border border-line bg-surface shadow-page">
        {/* The orange margin rule. Drawn by the animation in index.css. */}
        <span
          aria-hidden="true"
          className="margin-rule absolute top-0 bottom-0 left-[8.5rem] hidden w-px bg-accent sm:block"
        />

        <div className="page-text grid sm:grid-cols-[8.5rem_1fr]">
          {/* Margin notes: beside the text on desktop, above it on phones. */}
          <aside className="flex flex-wrap gap-x-4 gap-y-1 border-b border-accent px-6 pt-7 pb-4 sm:block sm:space-y-3 sm:border-b-0 sm:py-9 sm:pr-4 sm:pl-4 sm:text-right">
            {loading && <div className={`ml-auto h-3 w-12 ${bar}`} />}
            {!loading && !post && <p className="font-sans text-sm text-muted">{emptyPage.margin}</p>}
            {!loading && post && (
              <>
                <CategoryLink name={post.category} slug={post.category_slug} />
                <PostMeta
                  author={post.author.username}
                  date={post.published_at}
                  likes={post.total_likes}
                  comments={post.comments_count}
                  className="sm:space-y-0.5"
                />
              </>
            )}
          </aside>

          <div className="px-6 pt-6 pb-8 sm:py-9 sm:pr-10 sm:pl-6">
            {loading ? (
              <Skeleton />
            ) : (
              <>
                <h2 className="text-3xl leading-tight font-bold text-ink sm:text-4xl">
                  {post ? <Link to={postPath(post.id)} className="hover:underline decoration-accent decoration-2 underline-offset-4">{post.title}</Link> : emptyPage.title}
                </h2>
                <p className="mt-5 font-serif text-[1.075rem] leading-[1.75] text-ink-2 first-letter:float-left first-letter:mt-1 first-letter:mr-3 first-letter:text-[4.25rem] first-letter:leading-[0.78] first-letter:font-bold first-letter:text-ink">
                  {body}
                </p>
                {post && (
                  <Link
                    to={postsInCategory(post.category_slug)}
                    className={`mt-6 inline-block ${emphasisLink}`}
                  >
                    {moreFrom} {post.category}
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
