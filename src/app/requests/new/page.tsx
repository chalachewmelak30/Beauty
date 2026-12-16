import Link from "next/link";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import CreateRequestForm from "@/components/create-request-form";

export default function NewRequestPage() {
  return (
    <>
      <SiteHeader />
      <main className="inner-page">
        <section className="discover-intro page-shell">
          <span className="eyebrow">Say what you’re hoping to find</span>
          <h1>Write your <em>relationship request.</em></h1>
          <p>Be clear, kind, and honest about the kind of connection you want.</p>
        </section>
        <section className="page-shell new-request-shell">
          <Link className="back-link" href="/dashboard">← Back to your dashboard</Link>
          <CreateRequestForm />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
