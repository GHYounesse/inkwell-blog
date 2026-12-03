import { Link } from "react-router-dom";
import { nav, site } from "../content/site";
import { textLink } from "../lib/ui";
import { routes } from "../routes";
import Logo from "./Logo";
import Container from "./ui/Container";

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <Container className="grid gap-8 py-10 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <Logo height={28} />
          <p className="mt-3 max-w-[40ch] font-serif text-ink-2">{site.description}</p>
        </div>

        <nav aria-label="Footer" className="flex gap-6 text-sm">
          <Link to={routes.posts} className={textLink}>
            {nav.posts}
          </Link>
          <Link to={routes.login} className={textLink}>
            {nav.login}
          </Link>
        </nav>

        <p className="text-sm text-muted md:col-span-2">{site.colophon}</p>
      </Container>
    </footer>
  );
}
