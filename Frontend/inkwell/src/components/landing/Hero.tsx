import { Link } from "react-router-dom";
import { landing } from "../../content/landing";
import { count } from "../../lib/format";
import { btnPrimary, textLink } from "../../lib/ui";
import { routes } from "../../routes";
import type { LandingData, LandingPost } from "../../types";
import Container from "../ui/Container";
import ManuscriptPage from "./ManuscriptPage";

type Props = {
  status: "loading" | "error" | "ready";
  /** The post featured on the manuscript page (the top trending post). */
  lead?: LandingPost;
  stats?: LandingData["stats"];
};

const { headline, intro, primaryCta, secondaryCta } = landing.hero;

export default function Hero({ status, lead, stats }: Props) {
  return (
    // overflow-x-clip stops the tilted sheet behind the page from causing a horizontal scrollbar.
    <section className="overflow-x-clip">
      <Container className="grid gap-16 pt-14 pb-20 md:pt-20 lg:grid-cols-12 lg:gap-14 lg:pb-28">
        <div className="lg:col-span-6">
          <h1 className="text-[clamp(3.25rem,7vw,4.75rem)] leading-[0.95] font-extrabold tracking-tight text-ink">
            {headline.map((line, i) => (
              <span key={line} className="block">
                {line}
                {i < headline.length - 1 && <span className="sr-only"> </span>}
              </span>
            ))}
          </h1>

          <p className="mt-8 max-w-[32ch] font-serif text-xl leading-relaxed text-ink-2">
            {intro}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link to={routes.posts} className={btnPrimary}>
              {primaryCta}
            </Link>
            <Link to={routes.login} className={textLink}>
              {secondaryCta}
            </Link>
          </div>

          {stats && stats.posts > 0 && (
            <p className="mt-10 text-sm text-muted">
              {count(stats.posts, "post")} by {count(stats.authors, "writer")} so far.
            </p>
          )}
        </div>

        <div className="lg:col-span-6">
          <ManuscriptPage status={status} post={lead} />
        </div>
      </Container>
    </section>
  );
}
