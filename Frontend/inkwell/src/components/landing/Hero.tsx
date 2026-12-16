import { useState } from "react";
import { Link } from "react-router-dom";
import { landing } from "../../content/landing";
import { count } from "../../lib/format";
import { btnPrimary, textLink } from "../../lib/ui";
import { routes } from "../../routes";
import type { LandingData, LandingPost } from "../../types";
import Container from "../ui/Container";
import RuledPaper from "../ui/RuledPaper";
import ManuscriptPage from "./ManuscriptPage";

type Props = {
  status: "loading" | "error" | "ready";
  /** Posts the manuscript page can turn through (the trending posts). */
  posts: LandingPost[];
  stats?: LandingData["stats"];
};

const { headline, intro, primaryCta, secondaryCta, pager } = landing.hero;

export default function Hero({ status, posts, stats }: Props) {
  const [index, setIndex] = useState(0);
  const current = Math.min(index, Math.max(posts.length - 1, 0));
  const turn = (step: number) => setIndex((current + step + posts.length) % posts.length);

  return (
    // overflow-x-clip stops the tilted sheet behind the page from causing a horizontal scrollbar.
    <section className="relative overflow-x-clip">
      <RuledPaper />
      <Container className="relative grid gap-16 pt-14 pb-20 md:pt-20 lg:grid-cols-12 lg:gap-14 lg:pb-28">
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
            <Link to={routes.newPost} className={textLink}>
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
          <ManuscriptPage status={status} post={posts[current]} />

          {posts.length > 1 && (
            <div
              role="group"
              aria-label={pager.label}
              className="mt-10 flex items-center justify-end gap-5 font-sans text-sm"
            >
              <button type="button" onClick={() => turn(-1)} className={textLink}>
                {pager.previous}
              </button>
              <span className="text-muted" aria-live="polite">
                {pager.position(current + 1, posts.length)}
              </span>
              <button type="button" onClick={() => turn(1)} className={textLink}>
                {pager.next}
              </button>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
