import { isAxiosError } from "axios";
import { useContext } from "react";
import { Link, useParams } from "react-router-dom";
import PostActions from "../components/posts/PostActions";
import CategoryLink from "../components/ui/CategoryLink";
import Container from "../components/ui/Container";
import PostMeta from "../components/ui/PostMeta";
import StatusMessage from "../components/ui/StatusMessage";
import { postPage as copy } from "../content/pages";
import { AuthContext } from "../contexts/AuthContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePost } from "../hooks/usePost";
import { paragraphs, readingMinutes } from "../lib/text";
import { emphasisLink, headingXl, textLink } from "../lib/ui";
import { postsInCategory, routes } from "../routes";
import type { Post } from "../types";

const bar = "animate-pulse rounded bg-surface-2";

function Skeleton() {
  return (
    <div aria-hidden="true" className="space-y-5">
      <div className={`h-12 w-4/5 ${bar}`} />
      <div className={`mt-8 h-4 w-full ${bar}`} />
      <div className={`h-4 w-11/12 ${bar}`} />
      <div className={`h-4 w-5/6 ${bar}`} />
    </div>
  );
}

/** The post as a manuscript page: details in the left margin, the text beside them. */
function Article({ post }: { post: Post }) {
  const auth = useContext(AuthContext);
  const isAuthor = Boolean(auth?.username) && auth?.username === post.author.username;
  const body = paragraphs(post.content);
  const category = post.category;

  return (
    <article className="relative grid gap-x-10 gap-y-6 lg:grid-cols-[11rem_1fr]">
      {/* The orange margin rule, drawn once on load. */}
      <span
        aria-hidden="true"
        className="margin-rule absolute top-0 bottom-0 left-[12.25rem] hidden w-px bg-accent lg:block"
      />

      <aside className="flex flex-wrap items-baseline gap-x-5 gap-y-1 border-b border-accent pb-4 lg:sticky lg:top-24 lg:block lg:space-y-3 lg:self-start lg:border-b-0 lg:pb-0 lg:text-right">
        {category && <CategoryLink name={category.name} slug={category.slug} />}
        <PostMeta
          author={post.author.username}
          date={post.published_at ?? undefined}
          likes={post.total_likes}
          comments={post.comments?.length ?? 0}
          views={post.views}
          readingTime={copy.readingTime(readingMinutes(post.content))}
          className="lg:space-y-0.5"
        />
        {isAuthor && <PostActions postId={post.id} />}
      </aside>

      <div className="page-text min-w-0">
        {post.status === "draft" && (
          <p role="status" className="mb-4 font-sans text-sm font-semibold text-accent-ink">
            {copy.draftNotice}
          </p>
        )}
        <h1 className={`${headingXl} !leading-[1.1] sm:!text-6xl`}>{post.title}</h1>

        {post.image && (
          <img
            src={post.image}
            alt=""
            className="mt-8 aspect-[16/9] w-full rounded-[3px] border border-line object-cover"
          />
        )}

        <div className="mt-8 max-w-[65ch] space-y-6 font-serif text-[1.125rem] leading-[1.85] text-ink">
          {body.map((text, i) => (
            <p
              key={i}
              className={`whitespace-pre-line ${
                i === 0
                  ? "first-letter:float-left first-letter:mt-1 first-letter:mr-3 first-letter:text-[4.25rem] first-letter:leading-[0.78] first-letter:font-bold"
                  : ""
              }`}
            >
              {text}
            </p>
          ))}
        </div>

        {category && (
          <p className="mt-12 border-t border-line pt-6">
            <Link to={postsInCategory(category.slug)} className={emphasisLink}>
              {copy.moreIn} {category.name}
            </Link>
          </p>
        )}
      </div>
    </article>
  );
}

export default function PostDetail() {
  const { id = "" } = useParams();
  const request = usePost(id);
  const post = request.status === "ready" ? request.data : undefined;
  useDocumentTitle(post?.title);

  const notFound =
    request.status === "error" && isAxiosError(request.error) && request.error.response?.status === 404;

  return (
    <Container width="narrow" className="py-10 lg:py-14">
      <p className="mb-10">
        <Link to={routes.posts} className={textLink}>
          {copy.back}
        </Link>
      </p>

      {request.status === "loading" && (
        <>
          <span className="sr-only" role="status">
            {copy.loading}
          </span>
          <Skeleton />
        </>
      )}

      {post && <Article post={post} />}

      {notFound && (
        <div>
          <h1 className={headingXl}>{copy.notFoundTitle}</h1>
          <StatusMessage className="mt-4">{copy.notFound}</StatusMessage>
        </div>
      )}

      {request.status === "error" && !notFound && (
        <StatusMessage kind="error" className="!text-error">
          {copy.error}
        </StatusMessage>
      )}
    </Container>
  );
}
