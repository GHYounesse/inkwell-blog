import { useSearchParams } from "react-router-dom";
import CategoryFilter from "../components/posts/CategoryFilter";
import Pagination from "../components/posts/Pagination";
import PostEntry from "../components/posts/PostEntry";
import Container from "../components/ui/Container";
import RuledPaper from "../components/ui/RuledPaper";
import StatusMessage from "../components/ui/StatusMessage";
import { posts as copy } from "../content/pages";
import { PAGE_SIZE } from "../config";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useLanding } from "../hooks/useLanding";
import { usePosts } from "../hooks/usePosts";
import { count } from "../lib/format";
import { headingXl, navLink } from "../lib/ui";
import { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import { myDrafts, params } from "../routes";

const bar = "rounded bg-surface-2";

/** Placeholder rows with the same layout as PostEntry, so the page does not jump. */
function SkeletonList() {
  return (
    <ul aria-hidden="true" className="animate-pulse border-b border-line">
      {[0, 1, 2].map((i) => (
        <li key={i} className="grid gap-3 border-t border-line py-8 sm:grid-cols-[1fr_10rem]">
          <div className="space-y-3">
            <div className={`h-3 w-20 ${bar}`} />
            <div className={`h-7 w-2/3 ${bar}`} />
            <div className={`h-4 w-full max-w-lg ${bar}`} />
          </div>
          <div className={`h-12 ${bar}`} />
        </li>
      ))}
    </ul>
  );
}

/** The feed: all posts, or one category, a page at a time. */
export default function Posts() {
  const [search, setSearch] = useSearchParams();
  const auth = useContext(AuthContext);
  const category = search.get(params.category) ?? "";
  const showingDrafts = search.get(params.status) === "draft" && Boolean(auth?.isAuthenticated);
  const page = Math.max(1, Number(search.get(params.page)) || 1);

  const request = usePosts(category, page, showingDrafts ? "draft" : undefined);
  const landing = useLanding();
  const categories = landing.status === "ready" ? landing.data.categories : [];
  const heading = showingDrafts
    ? copy.drafts
    : (categories.find((c) => c.slug === category)?.name ?? copy.title);
  useDocumentTitle(heading);

  const goToPage = (next: number) => {
    const nextSearch = new URLSearchParams(search);
    if (next <= 1) nextSearch.delete(params.page);
    else nextSearch.set(params.page, String(next));
    setSearch(nextSearch);
    window.scrollTo({ top: 0 });
  };

  const results = request.status === "ready" ? request.data.results : [];
  const total = request.status === "ready" ? request.data.count : 0;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="relative overflow-x-clip">
      {/* Only behind the heading, so the lines never run through the posts. */}
      <RuledPaper className="text-ink !bottom-auto h-56" />

      <Container width="narrow" className="relative py-12 lg:py-16">
        <h1 className={headingXl}>{heading}</h1>
        {request.status === "ready" && total > 0 && (
          <p className="mt-3 font-sans text-sm text-muted">{count(total, "post")}</p>
        )}

        <div className="mt-10 grid gap-x-10 gap-y-6 md:grid-cols-[11rem_1fr]">
          <div>
            <CategoryFilter categories={categories} active={showingDrafts ? "\u0000" : category} />
            {auth?.isAuthenticated && (
              <Link
                to={myDrafts}
                aria-current={showingDrafts ? "page" : undefined}
                className={`${navLink(showingDrafts)} mt-3 inline-block`}
              >
                {copy.drafts}
              </Link>
            )}
          </div>

          <div>
            {request.status === "loading" && (
              <>
                <span className="sr-only" role="status">
                  {copy.loading}
                </span>
                <SkeletonList />
              </>
            )}
            {request.status === "error" && (
              <StatusMessage kind="error" className="!text-error">
                {copy.error}
              </StatusMessage>
            )}

            {request.status === "ready" && results.length === 0 && (
              <StatusMessage>
                {showingDrafts
                  ? copy.emptyDrafts
                  : category
                    ? copy.emptyInCategory(heading)
                    : copy.empty}
              </StatusMessage>
            )}

            {results.length > 0 && (
              <ul className="border-b border-line">
                {results.map((post) => (
                  <PostEntry key={post.id} post={post} />
                ))}
              </ul>
            )}

            <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} />
          </div>
        </div>
      </Container>
    </div>
  );
}
