import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { richText as copy } from "../../content/pages";
import { HIGHLIGHTS, TEXT_COLORS } from "./palette";
import type { Alignment } from "./palette";

/** "example.com" means a web address, not a page on this site. */
function withScheme(address: string): string {
  return /^([a-z][a-z0-9+.-]*:|\/|#)/i.test(address) ? address : `https://${address}`;
}

type Panel = "color" | "highlight" | "link" | "alt" | null;

const SWATCH: Record<string, string> = {
  red: "#dc2626",
  orange: "#ea580c",
  green: "#16a34a",
  blue: "#2563eb",
  purple: "#9333ea",
  gray: "#6b7280",
  yellow: "#facc15",
  pink: "#f472b6",
};

const button =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-[3px] font-sans text-sm font-semibold text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink disabled:opacity-40";
const pressed = "!bg-accent-light !text-ink";

type ToolProps = {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
};

function Tool({ label, active, onClick, children }: ToolProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      // Keep the selection in the text while a toolbar button is pressed.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`${button} ${active ? pressed : ""}`}
    >
      {children}
    </button>
  );
}

const Divider = () => <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-line" />;

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const alignLines: Record<Alignment, string[]> = {
  left: ["M4 6h16", "M4 12h10", "M4 18h14"],
  center: ["M4 6h16", "M7 12h10", "M5 18h14"],
  right: ["M4 6h16", "M10 12h10", "M6 18h14"],
  justify: ["M4 6h16", "M4 12h16", "M4 18h16"],
};

function AlignIcon({ align }: { align: Alignment }) {
  return (
    <Svg>
      {alignLines[align].map((d) => (
        <path key={d} d={d} />
      ))}
    </Svg>
  );
}

const alignLabel: Record<Alignment, string> = {
  left: copy.alignLeft,
  center: copy.alignCenter,
  right: copy.alignRight,
  justify: copy.alignJustify,
};

type Props = {
  editor: Editor;
  onPicture: (file: File) => void;
};

/** The formatting buttons above the text. Colours, links and picture descriptions open a row below. */
export default function Toolbar({ editor, onPicture }: Props) {
  const [panel, setPanel] = useState<Panel>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      code: e.isActive("code"),
      link: e.isActive("link"),
      color: e.isActive("textColor"),
      highlight: e.isActive("highlight"),
      align: (e.getAttributes("heading").textAlign ?? e.getAttributes("paragraph").textAlign ?? "left") as Alignment,
      imageSelected: e.isActive("image"),
      imageAlt: (e.getAttributes("image").alt as string | undefined) ?? "",
      linkHref: (e.getAttributes("link").href as string | undefined) ?? "",
    }),
  });

  const toggle = (next: Exclude<Panel, null>) => setPanel((current) => (current === next ? null : next));
  // Opening a panel for a selected picture, or closing the one that no longer applies.
  const shown: Panel = state.imageSelected && !panel ? "alt" : panel === "alt" && !state.imageSelected ? null : panel;

  return (
    <div className="sticky top-0 z-10 rounded-t-[3px] border-b border-line bg-surface">
      <div role="toolbar" aria-label={copy.toolbar} className="flex flex-wrap items-center gap-0.5 px-1.5 py-1.5">
        <Tool label={copy.bold} active={state.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
          <span className="font-serif font-bold">B</span>
        </Tool>
        <Tool label={copy.italic} active={state.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <span className="font-serif italic">I</span>
        </Tool>
        <Tool
          label={copy.underline}
          active={state.underline}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <span className="font-serif underline">U</span>
        </Tool>
        <Tool label={copy.strike} active={state.strike} onClick={() => editor.chain().focus().toggleStrike().run()}>
          <span className="font-serif line-through">S</span>
        </Tool>

        <Divider />

        <Tool
          label={copy.heading2}
          active={state.h2}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          H2
        </Tool>
        <Tool
          label={copy.heading3}
          active={state.h3}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          H3
        </Tool>

        <Divider />

        <Tool
          label={copy.bulletList}
          active={state.bullet}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <Svg>
            <path d="M9 6h11M9 12h11M9 18h11" />
            <path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" strokeWidth={3} />
          </Svg>
        </Tool>
        <Tool
          label={copy.orderedList}
          active={state.ordered}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <Svg>
            <path d="M10 6h10M10 12h10M10 18h10" />
            <path d="M4 5l1-1v4M3.5 14h2l-2 3h2" />
          </Svg>
        </Tool>
        <Tool label={copy.quote} active={state.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          <Svg>
            <path d="M5 8c0-2 1-3 3-3M5 8v4h4V8H5zM14 8c0-2 1-3 3-3M14 8v4h4V8h-4z" />
          </Svg>
        </Tool>
        <Tool label={copy.code} active={state.code} onClick={() => editor.chain().focus().toggleCode().run()}>
          <Svg>
            <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />
          </Svg>
        </Tool>
        <Tool label={copy.divider} onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          <Svg>
            <path d="M4 12h16" />
          </Svg>
        </Tool>

        <Divider />

        <Tool label={copy.textColor} active={state.color || panel === "color"} onClick={() => toggle("color")}>
          <span className="flex flex-col items-center leading-none">
            <span className="font-serif font-bold">A</span>
            <span aria-hidden="true" className="mt-0.5 h-[3px] w-4 rounded-full bg-accent" />
          </span>
        </Tool>
        <Tool
          label={copy.highlight}
          active={state.highlight || panel === "highlight"}
          onClick={() => toggle("highlight")}
        >
          <Svg>
            <path d="M4 20h6M14 4l6 6-8 8H8v-4l6-10z" />
          </Svg>
        </Tool>

        <Divider />

        {(["left", "center", "right", "justify"] as const).map((align) => (
          <Tool
            key={align}
            label={alignLabel[align]}
            active={state.align === align}
            onClick={() => editor.chain().focus().setTextAlign(align).run()}
          >
            <AlignIcon align={align} />
          </Tool>
        ))}

        <Divider />

        <Tool label={copy.link} active={state.link || panel === "link"} onClick={() => toggle("link")}>
          <Svg>
            <path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" />
          </Svg>
        </Tool>
        <Tool label={copy.image} onClick={() => fileInput.current?.click()}>
          <Svg>
            <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
            <circle cx="9" cy="10" r="1.5" />
            <path d="M4 17l5-4 4 3 3-2 4 3" />
          </Svg>
        </Tool>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          aria-label={copy.image}
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onPicture(file);
            e.target.value = "";
          }}
        />
      </div>

      {shown === "color" && (
        <Swatches
          legend={copy.textColor}
          names={TEXT_COLORS}
          onPick={(name) => {
            editor.chain().focus().setTextColor(name).run();
            setPanel(null);
          }}
          onClear={() => {
            editor.chain().focus().unsetTextColor().run();
            setPanel(null);
          }}
        />
      )}
      {shown === "highlight" && (
        <Swatches
          legend={copy.highlight}
          names={HIGHLIGHTS}
          onPick={(name) => {
            editor.chain().focus().setHighlight(name).run();
            setPanel(null);
          }}
          onClear={() => {
            editor.chain().focus().unsetHighlight().run();
            setPanel(null);
          }}
        />
      )}
      {shown === "link" && (
        <LinkRow
          key={state.linkHref}
          initial={state.linkHref}
          onApply={(href) => {
            const chain = editor.chain().focus().extendMarkRange("link");
            if (href) chain.setLink({ href: withScheme(href) }).run();
            else chain.unsetLink().run();
            setPanel(null);
          }}
        />
      )}
      {shown === "alt" && (
        <TextRow
          key="alt"
          label={copy.altText}
          apply={copy.altApply}
          initial={state.imageAlt}
          onApply={(alt) => editor.chain().focus().updateAttributes("image", { alt }).run()}
        />
      )}
    </div>
  );
}

type SwatchesProps = {
  legend: string;
  names: readonly string[];
  onPick: (name: never) => void;
  onClear: () => void;
};

function Swatches({ legend, names, onPick, onClear }: SwatchesProps) {
  return (
    <div role="group" aria-label={legend} className="flex flex-wrap items-center gap-1.5 border-t border-line px-2.5 py-2">
      {names.map((name) => (
        <button
          key={name}
          type="button"
          aria-label={copy.colorNames[name as keyof typeof copy.colorNames]}
          title={copy.colorNames[name as keyof typeof copy.colorNames]}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onPick(name as never)}
          className="size-7 rounded-full border border-line-strong transition-transform hover:scale-110"
          style={{ backgroundColor: SWATCH[name] }}
        />
      ))}
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={onClear}
        className="ml-2 font-sans text-sm font-medium text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink"
      >
        {copy.colorNone}
      </button>
    </div>
  );
}

type TextRowProps = {
  label: string;
  apply: string;
  initial: string;
  type?: "text" | "url";
  onApply: (value: string) => void;
  extra?: ReactNode;
};

/** One text box with an apply button, below the toolbar. */
function TextRow({ label, apply, initial, type = "text", onApply, extra }: TextRowProps) {
  const [value, setValue] = useState(initial);
  const submit = () => onApply(value.trim());
  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-line px-2.5 py-2">
      <input
        type={type}
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            submit();
          }
        }}
        className="min-w-0 flex-1 border-b border-line-strong bg-transparent px-1 py-1.5 font-sans text-sm text-ink focus:border-accent"
      />
      <button
        type="button"
        onClick={submit}
        className="rounded-md border border-line-strong px-3 py-1.5 font-sans text-sm font-semibold text-ink hover:border-ink"
      >
        {apply}
      </button>
      {extra}
    </div>
  );
}

/** A link address box. Applying an empty one takes the link off. */
function LinkRow({ initial, onApply }: { initial: string; onApply: (href: string) => void }) {
  return (
    <TextRow
      label={copy.linkAddress}
      apply={copy.linkApply}
      initial={initial}
      type="url"
      onApply={(href) => onApply(href)}
      extra={
        initial ? (
          <button
            type="button"
            onClick={() => onApply("")}
            className="font-sans text-sm font-medium text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink"
          >
            {copy.linkRemove}
          </button>
        ) : null
      }
    />
  );
}
