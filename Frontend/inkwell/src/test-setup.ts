import "@testing-library/jest-dom/vitest";

// ProseMirror (the post editor) measures the page. jsdom has no layout, so give it empty answers.
const noRects = () => ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] }) as unknown as DOMRectList;
const emptyRect = () => new DOMRect(0, 0, 0, 0);
Range.prototype.getClientRects = noRects;
Range.prototype.getBoundingClientRect = emptyRect;
Element.prototype.getClientRects = noRects;
document.elementFromPoint = () => null;
