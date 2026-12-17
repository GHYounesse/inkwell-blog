import { Extension, Mark, mergeAttributes } from "@tiptap/core";
import { ALIGNMENTS, HIGHLIGHTS, TEXT_COLORS } from "./palette";
import type { Alignment, Highlight, TextColor } from "./palette";

/*
 * The editor saves colours and alignment as class names (c-red, h-yellow, ta-center),
 * never as inline styles: the server only keeps classes from the palette, and the page
 * maps each one to a colour that is readable in light and dark mode.
 */

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    textColor: {
      setTextColor: (color: TextColor) => ReturnType;
      unsetTextColor: () => ReturnType;
    };
    highlight: {
      setHighlight: (color: Highlight) => ReturnType;
      unsetHighlight: () => ReturnType;
    };
    textAlign: {
      setTextAlign: (alignment: Alignment) => ReturnType;
    };
  }
}

const classOf = (element: HTMLElement, prefix: string, allowed: readonly string[]) => {
  const found = Array.from(element.classList)
    .filter((name) => name.startsWith(prefix))
    .map((name) => name.slice(prefix.length))
    .find((name) => allowed.includes(name));
  return found ?? null;
};

/** Coloured text: <span class="c-red">. */
export const TextColorMark = Mark.create({
  name: "textColor",
  addAttributes() {
    return { color: { default: null } };
  },
  parseHTML() {
    return [
      {
        tag: "span",
        getAttrs: (element) => {
          const color = classOf(element, "c-", TEXT_COLORS);
          return color ? { color } : false;
        },
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return ["span", mergeAttributes({ class: `c-${HTMLAttributes.color}` }), 0];
  },
  addCommands() {
    return {
      setTextColor: (color) => ({ commands }) => commands.setMark(this.name, { color }),
      unsetTextColor: () => ({ commands }) => commands.unsetMark(this.name),
    };
  },
});

/** Highlighted text: <mark class="h-yellow">. */
export const HighlightMark = Mark.create({
  name: "highlight",
  addAttributes() {
    return { color: { default: null } };
  },
  parseHTML() {
    return [
      {
        tag: "mark",
        getAttrs: (element) => {
          const color = classOf(element, "h-", HIGHLIGHTS);
          return color ? { color } : false;
        },
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return ["mark", mergeAttributes({ class: `h-${HTMLAttributes.color}` }), 0];
  },
  addCommands() {
    return {
      setHighlight: (color) => ({ commands }) => commands.setMark(this.name, { color }),
      unsetHighlight: () => ({ commands }) => commands.unsetMark(this.name),
    };
  },
});

/** Paragraph and heading alignment: class="ta-center". Left is the default and has no class. */
export const TextAlign = Extension.create({
  name: "textAlign",
  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading"],
        attributes: {
          textAlign: {
            default: "left",
            parseHTML: (element) => classOf(element, "ta-", ALIGNMENTS) ?? "left",
            renderHTML: (attributes) =>
              attributes.textAlign && attributes.textAlign !== "left"
                ? { class: `ta-${attributes.textAlign}` }
                : {},
          },
        },
      },
    ];
  },
  addCommands() {
    return {
      setTextAlign:
        (alignment) =>
        ({ commands }) =>
          ["paragraph", "heading"]
            .map((type) => commands.updateAttributes(type, { textAlign: alignment }))
            .some(Boolean),
    };
  },
});
