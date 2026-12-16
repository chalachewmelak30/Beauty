import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import AdminPanel from "@/components/admin-panel";

export default function AdminPage() {
  return (
    <>
      <SiteHeader />
      <main className="inner-page">
        <section className="discover-intro page-shell">
          <span className="eyebrow">Everly operations</span>
          <h1>Care for the <em>community.</em></h1>
          <p>Review reports, support members, and keep the space respectful.</p>
        </section>
        <AdminPanel />
      </main>
      <SiteFooter />
    </>
  );
}
