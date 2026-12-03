/**
 * Slowly drifting ruled lines for the background of a section. Put it inside a
 * `relative` parent; the text colour of `className` sets the line colour.
 */
export default function RuledPaper({ className = "text-ink" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`ruled-paper pointer-events-none absolute inset-0 ${className}`}
    />
  );
}
