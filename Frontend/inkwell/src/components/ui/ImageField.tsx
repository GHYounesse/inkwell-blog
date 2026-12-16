import { useEffect, useRef, useState } from "react";
import Field from "./Field";

type Props = {
  label: string;
  hint?: string;
  error?: string;
  /** The image the post already has, shown until a new file is chosen. */
  currentUrl?: string | null;
  onChange: (file: File | null) => void;
};

/** A file picker for one image, with a preview of the chosen (or current) image. */
export default function ImageField({ label, hint, error, currentUrl, onChange }: Props) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const objectUrl = useRef<string | null>(null);

  const release = () => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
  };

  // Free the preview when the field goes away.
  useEffect(() => release, []);

  const handleChange = (file: File | null) => {
    release();
    // Some environments (older browsers, jsdom) cannot make preview URLs.
    if (file && typeof URL.createObjectURL === "function") {
      objectUrl.current = URL.createObjectURL(file);
    }
    setPreviewUrl(objectUrl.current);
    onChange(file);
  };

  const shown = previewUrl ?? currentUrl;

  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <div>
          {shown && (
            <img
              src={shown}
              alt=""
              className="mb-3 aspect-[16/9] w-full max-w-sm rounded-[3px] border border-line object-cover"
            />
          )}
          <input
            {...control}
            type="file"
            accept="image/*"
            onChange={(e) => handleChange(e.target.files?.[0] ?? null)}
            className="block w-full font-sans text-sm text-ink-2 file:mr-4 file:cursor-pointer file:rounded-md file:border file:border-line-strong file:bg-transparent file:px-4 file:py-2 file:text-sm file:font-semibold file:text-ink hover:file:border-ink"
          />
        </div>
      )}
    </Field>
  );
}
