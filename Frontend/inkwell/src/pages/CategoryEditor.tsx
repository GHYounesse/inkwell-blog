import { isAxiosError } from "axios";
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createCategory, updateCategory } from "../api/blog";
import FormError from "../components/auth/FormError";
import Container from "../components/ui/Container";
import FormField from "../components/ui/FormField";
import RuledPaper from "../components/ui/RuledPaper";
import Sheet from "../components/ui/Sheet";
import StatusMessage from "../components/ui/StatusMessage";
import { auth as common, categoryEditor as copy } from "../content/pages";
import { useCategory } from "../hooks/useCategory";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { btnPrimary, btnText } from "../lib/ui";
import { routes } from "../routes";
import type { CategoryWithCount } from "../types";

/** The name form, shared by "add category" and "rename category". */
function CategoryForm({ category }: { category?: CategoryWithCount }) {
  const navigate = useNavigate();
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");

  const { submit, submitting, errors } = useFormSubmit(async () => {
    const input = { name, description };
    if (category) await updateCategory(String(category.id), input);
    else await createCategory(input);
  }, common.genericError);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (await submit()) navigate(routes.categories);
  };

  const message = errors.status === 403 ? copy.forbidden : errors.general;
  const label = category
    ? submitting
      ? copy.saving
      : copy.save
    : submitting
      ? copy.creating
      : copy.create;

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <FormField
        label={copy.name}
        hint={copy.nameHint}
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.fields.name}
        maxLength={100}
        autoFocus
        required
      />

      <FormField
        label={copy.description}
        hint={copy.descriptionHint}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        error={errors.fields.description}
        maxLength={200}
      />

      <FormError>{message}</FormError>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <button type="submit" disabled={submitting} className={`${btnPrimary} disabled:opacity-60`}>
          {label}
        </button>
        <Link to={routes.categories} className={btnText}>
          {copy.cancel}
        </Link>
      </div>
    </form>
  );
}

function RenameExisting({ id }: { id: string }) {
  const request = useCategory(id);

  if (request.status === "loading") return <StatusMessage>{copy.loading}</StatusMessage>;
  if (request.status === "error") {
    const missing = isAxiosError(request.error) && request.error.response?.status === 404;
    return (
      <StatusMessage kind="error" className="!text-error">
        {missing ? copy.notFound : copy.error}
      </StatusMessage>
    );
  }
  return <CategoryForm key={request.data.id} category={request.data} />;
}

/** Add a category (/categories/new) or edit one (/categories/:id/edit). Admins only. */
export default function CategoryEditor() {
  const { id } = useParams();
  const title = id ? copy.editTitle : copy.newTitle;
  useDocumentTitle(title);

  return (
    <div className="relative overflow-x-clip">
      <RuledPaper className="text-ink !bottom-auto h-56" />

      <Container width="narrow" className="relative py-12 lg:py-16">
        <Sheet title={title}>{id ? <RenameExisting id={id} /> : <CategoryForm />}</Sheet>
      </Container>
    </div>
  );
}
