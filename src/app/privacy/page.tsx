import Link from "next/link";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="legal-page page-shell">
        <span className="eyebrow">Your trust matters</span>
        <h1>Privacy, with <em>intention.</em></h1>
        <p className="legal-intro">Everly is designed around the idea that your story belongs to you. You should be able to decide what you share, who sees it, and when.</p>
        <div className="legal-callout"><strong>Preview notice</strong><p>This is a product-design preview, not a complete legal privacy notice. Before real accounts launch, the operator must publish a reviewed policy explaining data collection, storage, retention, vendors, user rights, and contact details.</p></div>
        <h2>What should stay private</h2>
        <p>Email addresses, phone numbers, passwords, private messages, and precise account details must never appear on public profiles. Profile fields and photos should be shared only according to the member’s privacy choices.</p>
        <h2>Your choices</h2>
        <p>Members should be able to control profile visibility, decide which photos to share, block or report other accounts, and request account deletion. Those controls require the secure account services to be configured before production use.</p>
        <h2>Contact</h2>
        <p>For questions about this preview, contact <a href="mailto:privacy@everly.example">privacy@everly.example</a>. Replace this placeholder with a monitored address before launch.</p>
        <Link className="text-link" href="/register">Back to Everly <span aria-hidden="true">↗</span></Link>
      </main>
      <SiteFooter />
    </>
  );
}
