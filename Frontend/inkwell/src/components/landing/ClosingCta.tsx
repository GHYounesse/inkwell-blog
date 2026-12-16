import { Link } from "react-router-dom";
import { landing } from "../../content/landing";
import { btnPrimary } from "../../lib/ui";
import { routes } from "../../routes";
import RuledPaper from "../ui/RuledPaper";
import Section from "../ui/Section";

const { title, text, cta } = landing.closing;

export default function ClosingCta() {
  return (
    <Section tone="inverse" background={<RuledPaper className="text-ink-inverse dark:text-ink" />}>
      <div className="grid gap-8 py-4 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <h2 className="max-w-[18ch] text-4xl leading-tight font-bold sm:text-6xl">{title}</h2>
          <p className="mt-5 max-w-[44ch] font-serif text-lg leading-relaxed opacity-85">{text}</p>
        </div>
        <Link to={routes.newPost} className={btnPrimary}>
          {cta}
        </Link>
      </div>
    </Section>
  );
}
