import { useContext } from "react";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext";
import { routes } from "../../routes";

/**
 * Shows its children to logged-in users. Everyone else is sent to the login page,
 * which brings them back here afterwards.
 */
export default function RequireAuth({ children }: { children: ReactNode }) {
  const auth = useContext(AuthContext);
  const location = useLocation();

  if (!auth?.isAuthenticated) {
    return <Navigate to={routes.login} replace state={{ from: location.pathname }} />;
  }
  return children;
}
