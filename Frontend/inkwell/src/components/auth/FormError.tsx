import StatusMessage from "../ui/StatusMessage";

/** An error that belongs to the whole form. Renders nothing when there is none. */
export default function FormError({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <StatusMessage kind="error" className="!text-error">
      {children}
    </StatusMessage>
  );
}
