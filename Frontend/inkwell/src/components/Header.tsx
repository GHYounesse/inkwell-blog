import { useContext } from "react";
import { Link, NavLink } from "react-router-dom";
import { nav, site } from "../content/site";
import { AuthContext } from "../contexts/AuthContext";
import { useScrolled } from "../hooks/useScrolled";
import { btnPrimarySmall, btnText, navLink } from "../lib/ui";
import { routes } from "../routes";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import Container from "./ui/Container";

export default function Header() {
  const auth = useContext(AuthContext);
  // After the reader scrolls, the bar gets slimmer and its border stronger.
  const scrolled = useScrolled();

  return (
    <header
      className={`sticky top-0 z-20 border-b bg-background/90 backdrop-blur transition-colors duration-200 ${
        scrolled ? "border-line-strong" : "border-line"
      }`}
    >
      <Container
        className={`flex flex-wrap items-center justify-between gap-x-4 transition-[padding] duration-200 motion-reduce:transition-none ${
          scrolled ? "py-1" : "py-2.5"
        }`}
      >
        <Link to={routes.home} aria-label={`${site.name} home`} className="shrink-0">
          <Logo height={scrolled ? 26 : 34} />
        </Link>

        <nav aria-label="Main" className="ml-auto flex items-center gap-4 whitespace-nowrap sm:gap-6">
          <NavLink to={routes.posts} className={({ isActive }) => navLink(isActive)}>
            {nav.posts}
          </NavLink>
          <NavLink to={routes.categories} className={({ isActive }) => navLink(isActive)}>
            {nav.categories}
          </NavLink>

          {auth?.isAuthenticated ? (
            <>
              <Link to={routes.newPost} className={btnPrimarySmall}>
                {nav.write}
              </Link>
              <button type="button" onClick={auth.logout} className={btnText}>
                {nav.logout}
              </button>
            </>
          ) : (
            <Link to={routes.login} className={btnPrimarySmall}>
              {nav.login}
            </Link>
          )}

          <ThemeToggle />
        </nav>
      </Container>

      {/* Drawn once on page load. Decorative only. */}
      <span
        aria-hidden="true"
        className="nav-trace pointer-events-none absolute right-0 -bottom-px left-0 h-px bg-accent"
      />
    </header>
  );
}
