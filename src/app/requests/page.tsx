import Link from "next/link";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import RelationshipRequests from "@/components/relationship-requests";

export default function RequestsPage() {
  return (
    <>
      <SiteHeader />
      <main className="inner-page">
        <section className="discover-intro page-shell request-page-intro">
          <span className="eyebrow">A little more than a swipe</span>
          <h1>Intentions worth <em>sharing.</em></h1>
          <p>Read what people are hoping to find—and meet them where it matters.</p>
          <Link className="button button-plum" href="/register">Share what you’re looking for <span aria-hidden="true">↗</span></Link>
        </section>
        <RelationshipRequests />
      </main>
      <SiteFooter />
    </>
  );
}
