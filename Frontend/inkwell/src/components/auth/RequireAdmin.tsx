import { useContext } from "react";
import type { ReactNode } from "react";
import { AuthContext } from "../../contexts/AuthContext";
import { categoryEditor as copy } from "../../content/pages";
import StatusMessage from "../ui/StatusMessage";
import RequireAuth from "./RequireAuth";

/**
 * Shows its children to admins. Logged-out visitors are sent to log in,
 * and other members are told the page is not for them.
 * The server enforces this too; the check here only spares people a form that cannot be saved.
 */
export default function RequireAdmin({ children }: { children: ReactNode }) {
  const auth = useContext(AuthContext);

  return (
    <RequireAuth>
      {/* The profile arrives a moment after login, so the username tells us it has loaded. */}
      {auth?.username === null ? (
        <StatusMessage className="mx-auto max-w-3xl px-6 py-12">{copy.loading}</StatusMessage>
      ) : auth?.isStaff ? (
        children
      ) : (
        <StatusMessage kind="error" className="mx-auto max-w-3xl px-6 py-12 !text-error">
          {copy.forbidden}
        </StatusMessage>
      )}
    </RequireAuth>
  );
}
