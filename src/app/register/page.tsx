import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import RegisterForm from "@/components/register-form";

export default function RegisterPage() {
  return (
    <>
      <SiteHeader />
      <main className="auth-page">
        <div className="auth-photo-panel register-photo">
          <span className="eyebrow">Start with a little possibility</span>
          <blockquote>“The best things begin when you show up as yourself.”</blockquote>
          <span className="auth-photo-credit">A more intentional way to meet.</span>
        </div>
        <section className="auth-form-panel">
          <div className="auth-form-inner">
            <span className="eyebrow">Your story starts here</span>
            <h1>Create your <em>Everly account.</em></h1>
            <p className="auth-lede">A few details, then you’re on your way to something meaningful.</p>
            <RegisterForm />
            <p className="auth-switch">Already have an account? <a href="/login">Log in</a></p>
            <p className="form-privacy">By continuing, you confirm that you’re 18 or older. Your email and phone are never shown publicly.</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
