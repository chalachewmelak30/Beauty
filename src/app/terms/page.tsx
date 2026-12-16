import Link from "next/link";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main className="legal-page page-shell">
        <span className="eyebrow">A respectful community</span>
        <h1>Good connections start with <em>good intentions.</em></h1>
        <p className="legal-intro">Everly is intended for adults aged 18 and over who want to meet one another respectfully and honestly.</p>
        <div className="legal-callout"><strong>Preview notice</strong><p>This page is not a binding set of terms. Have qualified counsel prepare and approve the terms, safety rules, moderation process, and dispute details before opening the service to members.</p></div>
        <h2>Our community expectations</h2>
        <p>Be honest about who you are and what you’re looking for. Respect other people’s boundaries and consent. Do not impersonate others, harass people, share someone’s private information, or use the service to scam, threaten, or exploit anyone.</p>
        <h2>Safety tools</h2>
        <p>Blocking, reporting, content moderation, and account review are essential parts of a real relationship platform. They must be implemented and staffed before Everly accepts real member content.</p>
        <h2>Age requirement</h2>
        <p>Everly is exclusively for adults 18 and older. Age checks at registration should be backed by server-side validation.</p>
        <Link className="text-link" href="/register">Back to Everly <span aria-hidden="true">↗</span></Link>
      </main>
      <SiteFooter />
    </>
  );
}
