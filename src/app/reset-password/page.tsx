import Link from "next/link";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import ResetPasswordForm from "@/components/reset-password-form";

export default async function ResetPasswordPage({
  searchParams,
}: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  return (
    <>
      <SiteHeader />
      <main className="reset-page">
        <section className="reset-card">
          <span className="eyebrow">A fresh start</span>
          <h1>Choose a new <em>password.</em></h1>
          <p>Choose a long, unique password you don’t use anywhere else.</p>
          {token ? <ResetPasswordForm token={token} /> : <p className="form-status error">This reset link is missing its token. Request a fresh one from the password reset page.</p>}
          <p className="auth-switch"><Link href="/login">Back to log in</Link></p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
