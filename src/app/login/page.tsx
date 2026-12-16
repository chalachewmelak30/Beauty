import Link from "next/link";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import LoginForm from "@/components/login-form";

export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <main className="auth-page">
        <div className="auth-photo-panel login-photo">
          <span className="eyebrow">Welcome back</span>
          <blockquote>“There’s always room for a new beginning.”</blockquote>
          <span className="auth-photo-credit">Your next chapter is waiting.</span>
        </div>
        <section className="auth-form-panel">
          <div className="auth-form-inner login-form-inner">
            <span className="eyebrow">It’s lovely to see you</span>
            <h1>Let’s pick up <em>where you left off.</em></h1>
            <p className="auth-lede">Sign in to find your people and continue the conversation.</p>
            <LoginForm />
            <p className="auth-switch">New to Everly? <Link href="/register">Create an account</Link></p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
