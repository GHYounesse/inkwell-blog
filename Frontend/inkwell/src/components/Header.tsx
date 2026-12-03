import { useContext } from "react";
import { Link, NavLink } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  const auth = useContext(AuthContext);

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="site-header__brand" aria-label="Inkwell home">
          <Logo />
        </Link>

        <nav className="site-header__nav" aria-label="Main">
          <NavLink to="/" end>
            Home
          </NavLink>
          {auth?.isAuthenticated ? (
            <button type="button" className="link-button" onClick={auth.logout}>
              Logout
            </button>
          ) : (
            <NavLink to="/login">Login</NavLink>
          )}
        </nav>

        <ThemeToggle />
      </div>
    </header>
  );
}
