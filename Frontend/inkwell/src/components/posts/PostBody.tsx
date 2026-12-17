/**
 * A post's text. The server only saves HTML from an allow-list (blog/richtext.py), which
 * is why it is safe to put straight into the page.
 */
export default function PostBody({ html, dropCap = false }: { html: string; dropCap?: boolean }) {
  return (
    <div
      className={`post-body max-w-[65ch] ${dropCap ? "post-body--cap" : ""}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
