import Link from "next/link";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import VerifyEmailAction from "@/components/verify-email-action";

export default async function VerifyEmailPage({
  searchParams,
}: PageProps<"/verify-email">) {
  const { token } = await searchParams;
  return (
    <>
      <SiteHeader />
      <main className="reset-page">
        <section className="reset-card">
          <span className="eyebrow">One last little step</span>
          <h1>Verify your <em>email.</em></h1>
          <p>Confirm your email address to keep your Everly account safe and ready to use.</p>
          {token ? <VerifyEmailAction token={token} /> : <p className="form-status error">This verification link is missing its token. Request a fresh link from the registration flow.</p>}
          <p className="auth-switch"><Link href="/login">Back to log in</Link></p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
