import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import DiscoverPeople from "@/components/discover-people";

export default function DiscoverPage() {
  return (
    <>
      <SiteHeader />
      <main className="inner-page">
        <section className="discover-intro page-shell">
          <span className="eyebrow">Good people, good intentions</span>
          <h1>Meet someone <em>worth knowing.</em></h1>
          <p>Take your time. Explore people who are here for something meaningful, too.</p>
        </section>
        <DiscoverPeople />
      </main>
      <SiteFooter />
    </>
  );
}
