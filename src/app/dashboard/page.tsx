import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import DashboardPanel from "@/components/dashboard-panel";

export default function DashboardPage() {
  return (
    <>
      <SiteHeader />
      <main className="inner-page">
        <section className="discover-intro page-shell">
          <span className="eyebrow">Your Everly space</span>
          <h1>A little space for <em>your story.</em></h1>
          <p>Update the details you share, see who’s interested, and keep up with your connections.</p>
        </section>
        <DashboardPanel />
      </main>
      <SiteFooter />
    </>
  );
}
