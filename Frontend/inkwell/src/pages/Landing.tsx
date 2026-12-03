import Categories from "../components/landing/Categories";
import ClosingCta from "../components/landing/ClosingCta";
import Features from "../components/landing/Features";
import Hero from "../components/landing/Hero";
import Trending from "../components/landing/Trending";
import { useLanding } from "../hooks/useLanding";

/** Public landing page, shown to logged-out visitors. Each section is its own component. */
export default function Landing() {
  const request = useLanding();
  const data = request.status === "ready" ? request.data : undefined;
  const trending = data?.trending ?? [];

  return (
    <>
      <Hero status={request.status} lead={trending[0]} stats={data?.stats} />
      <Trending status={request.status} posts={trending} />
      <Categories categories={data?.categories ?? []} />
      <Features />
      <ClosingCta />
    </>
  );
}
