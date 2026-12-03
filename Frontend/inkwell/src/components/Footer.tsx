import { useContext } from "react";
import { Link } from "react-router-dom";
import { nav, site } from "../content/site";
import { AuthContext } from "../contexts/AuthContext";
import { textLink } from "../lib/ui";
import { routes } from "../routes";
import Logo from "./Logo";
import Container from "./ui/Container";

type Props = {
  /** One quiet row (logo and a link). The full footer is for the landing page. */
  minimal?: boolean;
};

export default function Footer({ minimal = false }: Props) {
  const auth = useContext(AuthContext);

  const links = (
    <nav aria-label="Footer" className="flex gap-6 text-sm">
      <Link to={routes.posts} className={textLink}>
        {nav.posts}
      </Link>
      {!minimal && !auth?.isAuthenticated && (
        <Link to={routes.login} className={textLink}>
          {nav.login}
        </Link>
      )}
    </nav>
  );

  if (minimal) {
    return (
      <footer className="border-t border-line">
        <Container className="flex items-center justify-between gap-4 py-5">
          <Logo height={22} />
          {links}
        </Container>
      </footer>
    );
  }

  return (
    <footer className="border-t border-line">
      <Container className="grid gap-8 py-10 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <Logo height={28} />
          <p className="mt-3 max-w-[40ch] font-serif text-ink-2">{site.description}</p>
        </div>

        {links}

        <p className="text-sm text-muted md:col-span-2">{site.colophon}</p>
      </Container>
    </footer>
  );
}
