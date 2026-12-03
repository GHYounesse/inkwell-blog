import { useContext } from "react";
import { Link, NavLink } from "react-router-dom";
import { nav, site } from "../content/site";
import { AuthContext } from "../contexts/AuthContext";
import { btnQuietSmall, navLink } from "../lib/ui";
import { routes } from "../routes";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import Container from "./ui/Container";

export default function Header() {
  const auth = useContext(AuthContext);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-background/90 backdrop-blur">
      <Container className="flex items-center justify-between gap-4 py-3">
        <Link to={routes.home} aria-label={`${site.name} home`}>
          <Logo height={32} />
        </Link>

        <nav aria-label="Main" className="flex items-center gap-5">
          <NavLink
            to={routes.home}
            end
            className={({ isActive }) => `hidden sm:inline ${navLink(isActive)}`}
          >
            {nav.home}
          </NavLink>
          <NavLink to={routes.posts} className={({ isActive }) => navLink(isActive)}>
            {nav.posts}
          </NavLink>

          {auth?.isAuthenticated ? (
            <button type="button" onClick={auth.logout} className={btnQuietSmall}>
              {nav.logout}
            </button>
          ) : (
            <Link to={routes.login} className={btnQuietSmall}>
              {nav.login}
            </Link>
          )}

          <ThemeToggle />
        </nav>
      </Container>
    </header>
  );
}
