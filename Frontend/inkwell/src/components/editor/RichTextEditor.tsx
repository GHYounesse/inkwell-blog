import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useRef, useState } from "react";
import { uploadPostImage } from "../../api/blog";
import { richText as copy } from "../../content/pages";
import Field from "../ui/Field";
import type { FieldControlProps } from "../ui/Field";
import { HighlightMark, TextAlign, TextColorMark } from "./extensions";
import Toolbar from "./Toolbar";

type Props = {
  label: string;
  hint?: string;
  error?: string;
  /** The post's HTML. Read once, when the editor starts. */
  value: string;
  onChange: (html: string) => void;
};

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

type SurfaceProps = Pick<Props, "label" | "value" | "onChange"> & {
  control: FieldControlProps;
  invalid: boolean;
};

function Surface({ label, value, onChange, control, invalid }: SurfaceProps) {
  const [uploads, setUploads] = useState(0);
  const [uploadFailed, setUploadFailed] = useState(false);
  // The paste and drop handlers are made with the editor, but need the editor to add a picture.
  const addPicture = useRef<(file: File) => void>(() => {});

  const editor = useEditor({
    content: value,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: { target: "_blank", rel: "noopener noreferrer nofollow" },
        },
      }),
      Image.configure({ allowBase64: false }),
      Placeholder.configure({ placeholder: copy.placeholder }),
      TextColorMark,
      HighlightMark,
      TextAlign,
    ],
    editorProps: {
      attributes: {
        id: control.id,
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
        ...(control["aria-describedby"] ? { "aria-describedby": control["aria-describedby"] } : {}),
      },
      handlePaste: (_view, event) => takeImages(event.clipboardData?.files, (f) => addPicture.current(f)),
      handleDrop: (_view, event) => takeImages(event.dataTransfer?.files, (f) => addPicture.current(f)),
    },
    onUpdate: ({ editor: current }) => onChange(current.isEmpty ? "" : current.getHTML()),
  });

  addPicture.current = async (file: File) => {
    if (!editor || !IMAGE_TYPES.includes(file.type)) return;
    setUploadFailed(false);
    setUploads((n) => n + 1);
    try {
      const src = await uploadPostImage(file);
      // Put the picture after the paragraph, list or quote the cursor is in, not inside it.
      const { $to } = editor.state.selection;
      const at = $to.depth >= 1 ? $to.after(1) : $to.pos;
      editor.chain().focus().insertContentAt(at, { type: "image", attrs: { src, alt: "" } }).run();
      // Leave the new picture selected: that opens the box for describing it.
      editor.state.doc.descendants((node, pos) => {
        if (node.type.name === "image" && node.attrs.src === src && !node.attrs.alt) {
          editor.commands.setNodeSelection(pos);
        }
        return true;
      });
    } catch {
      setUploadFailed(true);
    } finally {
      setUploads((n) => n - 1);
    }
  };

  return (
    <div
      className={`rounded-[3px] border bg-transparent transition-colors focus-within:border-accent ${
        invalid ? "!border-error" : "border-line-strong"
      }`}
    >
      {editor && <Toolbar editor={editor} onPicture={(file) => addPicture.current(file)} />}
      <div className="post-body px-3.5 py-3">
        <EditorContent editor={editor} />
      </div>
      {uploads > 0 && (
        <p role="status" className="border-t border-line px-3.5 py-2 font-sans text-sm text-muted">
          {copy.uploading}
        </p>
      )}
      {uploadFailed && (
        <p role="alert" className="border-t border-line px-3.5 py-2 font-sans text-sm text-error">
          {copy.uploadFailed}
        </p>
      )}
    </div>
  );
}

/** Hands pasted or dropped pictures on. Returns true when it took them, so the editor leaves them alone. */
function takeImages(files: FileList | undefined | null, add: (file: File) => void): boolean {
  const pictures = Array.from(files ?? []).filter((f) => f.type.startsWith("image/"));
  pictures.forEach(add);
  return pictures.length > 0;
}

/**
 * The rich-text box for a post: a toolbar over the text. The text is HTML; the server
 * cleans it again on save, so only what the toolbar can make is kept.
 */
export default function RichTextEditor({ label, hint, error, value, onChange }: Props) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <Surface label={label} value={value} onChange={onChange} control={control} invalid={Boolean(error)} />
      )}
    </Field>
  );
}
