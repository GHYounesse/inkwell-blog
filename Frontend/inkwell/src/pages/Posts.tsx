import { useSearchParams } from "react-router-dom";
import CategoryFilter from "../components/posts/CategoryFilter";
import Pagination from "../components/posts/Pagination";
import PostEntry from "../components/posts/PostEntry";
import Container from "../components/ui/Container";
import StatusMessage from "../components/ui/StatusMessage";
import { posts as copy } from "../content/pages";
import { PAGE_SIZE } from "../config";
import { useLanding } from "../hooks/useLanding";
import { usePosts } from "../hooks/usePosts";
import { headingXl } from "../lib/ui";
import { params } from "../routes";

/** The feed: all posts, or one category, a page at a time. */
export default function Posts() {
  const [search, setSearch] = useSearchParams();
  const category = search.get(params.category) ?? "";
  const page = Math.max(1, Number(search.get(params.page)) || 1);

  const request = usePosts(category, page);
  const landing = useLanding();
  const categories = landing.status === "ready" ? landing.data.categories : [];

  const goToPage = (next: number) => {
    const nextSearch = new URLSearchParams(search);
    if (next <= 1) nextSearch.delete(params.page);
    else nextSearch.set(params.page, String(next));
    setSearch(nextSearch);
    window.scrollTo({ top: 0 });
  };

  const results = request.status === "ready" ? request.data.results : [];
  const totalPages = request.status === "ready" ? Math.ceil(request.data.count / PAGE_SIZE) : 0;

  return (
    <Container width="narrow" className="py-12">
      <h1 className={headingXl}>{category || copy.title}</h1>

      <div className="mt-10 grid gap-x-10 gap-y-6 md:grid-cols-[11rem_1fr]">
        <CategoryFilter categories={categories} active={category} />

        <div>
          {request.status === "loading" && <StatusMessage>{copy.loading}</StatusMessage>}
          {request.status === "error" && <StatusMessage kind="error">{copy.error}</StatusMessage>}

          {request.status === "ready" && results.length === 0 && (
            <StatusMessage>{category ? copy.emptyInCategory(category) : copy.empty}</StatusMessage>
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
  );
}
