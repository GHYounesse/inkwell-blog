/**
 * The colours a writer can choose from. The names must match the lists in the
 * backend (blog/richtext.py): the server drops any other colour class. The actual
 * colours live in styles/post-body.css, where each has a light and a dark version.
 */
export const TEXT_COLORS = ["red", "orange", "green", "blue", "purple", "gray"] as const;
export const HIGHLIGHTS = ["yellow", "green", "blue", "pink"] as const;
export const ALIGNMENTS = ["left", "center", "right", "justify"] as const;

export type TextColor = (typeof TEXT_COLORS)[number];
export type Highlight = (typeof HIGHLIGHTS)[number];
export type Alignment = (typeof ALIGNMENTS)[number];
