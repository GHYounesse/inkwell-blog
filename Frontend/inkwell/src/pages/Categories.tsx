import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import CategoryRow from "../components/categories/CategoryRow";
import Container from "../components/ui/Container";
import RuledPaper from "../components/ui/RuledPaper";
import StatusMessage from "../components/ui/StatusMessage";
import { categoriesPage as copy } from "../content/pages";
import { AuthContext } from "../contexts/AuthContext";
import { useCategories } from "../hooks/useCategories";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { btnPrimarySmall, headingXl } from "../lib/ui";
import { routes } from "../routes";

/** All categories with their post counts. Admins can add, rename and delete them here. */
export default function Categories() {
  const auth = useContext(AuthContext);
  const canManage = Boolean(auth?.isStaff);
  const request = useCategories();
  const [removed, setRemoved] = useState<number[]>([]);
  useDocumentTitle(copy.title);

  const categories = request.status === "ready" ? request.data.filter((c) => !removed.includes(c.id)) : [];

  return (
    <div className="relative overflow-x-clip">
      <RuledPaper className="text-ink !bottom-auto h-56" />

      <Container width="narrow" className="relative py-12 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div>
            <h1 className={headingXl}>{copy.title}</h1>
            <p className="mt-3 font-serif text-lg text-ink-2">{copy.intro}</p>
          </div>
          {canManage && (
            <Link to={routes.newCategory} className={btnPrimarySmall}>
              {copy.add}
            </Link>
          )}
        </div>

        <div className="mt-10 max-w-2xl">
          {request.status === "loading" && <StatusMessage>{copy.loading}</StatusMessage>}
          {request.status === "error" && (
            <StatusMessage kind="error" className="!text-error">
              {copy.error}
            </StatusMessage>
          )}
          {request.status === "ready" && categories.length === 0 && (
            <StatusMessage>{canManage ? copy.emptyAdmin : copy.empty}</StatusMessage>
          )}

          {categories.length > 0 && (
            <ul className="border-b border-line">
              {categories.map((category) => (
                <CategoryRow
                  key={category.id}
                  category={category}
                  canManage={canManage}
                  onDeleted={(id) => setRemoved((ids) => [...ids, id])}
                />
              ))}
            </ul>
          )}
        </div>
      </Container>
    </div>
  );
}
