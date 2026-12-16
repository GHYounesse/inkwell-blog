import { isAxiosError } from "axios";
import { useContext, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createPost, updatePost } from "../api/blog";
import FormError from "../components/auth/FormError";
import Container from "../components/ui/Container";
import FormField from "../components/ui/FormField";
import ImageField from "../components/ui/ImageField";
import RuledPaper from "../components/ui/RuledPaper";
import SelectField from "../components/ui/SelectField";
import Sheet from "../components/ui/Sheet";
import StatusMessage from "../components/ui/StatusMessage";
import TextAreaField from "../components/ui/TextAreaField";
import { auth as common, editor as copy, postPage } from "../content/pages";
import { AuthContext } from "../contexts/AuthContext";
import { useCategories } from "../hooks/useCategories";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { usePost } from "../hooks/usePost";
import { btnPrimary, btnQuiet, btnText } from "../lib/ui";
import { postPath, routes } from "../routes";
import type { Post, PostStatus } from "../types";

type FormProps = {
  /** The post being edited. Leave out to write a new one. */
  post?: Post;
};

/** The writing form, shared by "new post" and "edit post". */
function EditorForm({ post }: FormProps) {
  const navigate = useNavigate();
  const [title, setTitle] = useState(post?.title ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [categoryId, setCategoryId] = useState(post?.category ? String(post.category.id) : "");
  const [image, setImage] = useState<File | null>(null);
  const savedId = useRef<number | null>(null);
  // Chosen by the button that was pressed: "Publish" or "Save draft".
  const nextStatus = useRef<PostStatus>(post?.status ?? "published");
  const [savingAs, setSavingAs] = useState<PostStatus>("published");
  const categories = useCategories();

  const { submit, submitting, errors } = useFormSubmit(async () => {
    const input = { title, content, categoryId: Number(categoryId), status: nextStatus.current, image };
    const saved = post ? await updatePost(String(post.id), input) : await createPost(input);
    savedId.current = saved.id;
  }, common.genericError);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const pressed = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const status: PostStatus =
      pressed?.value === "draft" || pressed?.value === "published"
        ? pressed.value
        : (post?.status ?? "published");
    nextStatus.current = status;
    setSavingAs(status);
    if ((await submit()) && savedId.current !== null) navigate(postPath(savedId.current));
  };

  const options = categories.status === "ready" ? categories.data : [];
  const noCategories = categories.status === "ready" && options.length === 0;
  const message = errors.status === 403 ? copy.forbidden : errors.general;
  const editing = Boolean(post);
  // A draft offers both "Publish" and "Save draft". A published post can only be saved.
  const isDraft = post?.status === "draft";

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <FormField
        label={copy.title}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={errors.fields.title}
        maxLength={100}
        required
      />

      <SelectField
        label={copy.category}
        value={categoryId}
        onChange={(e) => setCategoryId(e.target.value)}
        error={errors.fields.category_id ?? (noCategories ? copy.noCategories : undefined)}
        required
      >
        <option value="">{copy.categoryPlaceholder}</option>
        {options.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </SelectField>

      <ImageField
        label={copy.image}
        hint={copy.imageHint}
        error={errors.fields.image}
        currentUrl={post?.image}
        onChange={setImage}
      />

      <TextAreaField
        label={copy.content}
        hint={copy.contentHint}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        error={errors.fields.content}
        rows={14}
        required
      />

      <FormError>{message}</FormError>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        {isDraft ? (
          <>
            <button
              type="submit"
              disabled={submitting}
              value="published"
              className={`${btnPrimary} disabled:opacity-60`}
            >
              {submitting && savingAs === "published" ? copy.publishing : copy.publish}
            </button>
            <button
              type="submit"
              disabled={submitting}
              value="draft"
              className={`${btnQuiet} disabled:opacity-60`}
            >
              {submitting && savingAs === "draft" ? copy.savingDraft : copy.saveDraft}
            </button>
          </>
        ) : (
          <button
            type="submit"
            disabled={submitting}
            value="published"
            className={`${btnPrimary} disabled:opacity-60`}
          >
            {editing ? (submitting ? copy.saving : copy.save) : submitting ? copy.publishing : copy.publish}
          </button>
        )}
        {!editing && (
          <button
            type="submit"
            disabled={submitting}
            value="draft"
            className={`${btnQuiet} disabled:opacity-60`}
          >
            {submitting && savingAs === "draft" ? copy.savingDraft : copy.saveDraft}
          </button>
        )}
        <Link to={post ? postPath(post.id) : routes.posts} className={btnText}>
          {copy.cancel}
        </Link>
      </div>
    </form>
  );
}

/** Loads the post to edit, and checks that the logged-in user wrote it. */
function EditExisting({ id }: { id: string }) {
  const auth = useContext(AuthContext);
  const request = usePost(id);

  if (request.status === "loading") {
    return <StatusMessage>{postPage.loading}</StatusMessage>;
  }
  if (request.status === "error") {
    const missing = isAxiosError(request.error) && request.error.response?.status === 404;
    return (
      <StatusMessage kind="error" className="!text-error">
        {missing ? postPage.notFound : postPage.error}
      </StatusMessage>
    );
  }

  const post = request.data;
  // The server enforces this too. Checking here saves the author from writing something they cannot save.
  if (auth?.username && auth.username !== post.author.username) {
    return (
      <StatusMessage kind="error" className="!text-error">
        {copy.forbidden}
      </StatusMessage>
    );
  }
  return <EditorForm key={post.id} post={post} />;
}

/** Write a new post (/posts/new) or edit one (/posts/:id/edit). */
export default function PostEditor() {
  const { id } = useParams();
  const title = id ? copy.editTitle : copy.newTitle;
  useDocumentTitle(title);

  return (
    <div className="relative overflow-x-clip">
      <RuledPaper className="text-ink !bottom-auto h-56" />

      <Container width="narrow" className="relative py-12 lg:py-16">
        <Sheet title={title}>{id ? <EditExisting id={id} /> : <EditorForm />}</Sheet>
      </Container>
    </div>
  );
}
