import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import PasswordResetForm from "@/components/password-reset-form";

export default function ForgotPasswordPage() {
  return (
    <>
      <SiteHeader />
      <main className="reset-page">
        <section className="reset-card">
          <span className="eyebrow">A fresh start</span>
          <h1>Reset your <em>password.</em></h1>
          <p>Enter the email address on your account. If the reset service is configured, we’ll send you a secure link.</p>
          <PasswordResetForm />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
