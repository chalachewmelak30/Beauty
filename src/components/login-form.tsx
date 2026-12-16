"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function LoginForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
      setMessage("Sign in is not connected yet. Configure the NestJS API before using member accounts.");
      return;
    }
    const values = new FormData(event.currentTarget);
    setSubmitting(true);
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: values.get("email"), password: values.get("password") }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(typeof result.message === "string" ? result.message : "That email and password combination wasn’t recognized.");
        return;
      }
      router.push("/discover");
    } catch {
      setMessage("We couldn’t reach the account service. Please try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="auth-form login-form" onSubmit={handleSubmit}>
      <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" placeholder="Your password" required /></label>
      <div className="forgot-row"><span>Keep your account private.</span><Link href="/forgot-password">Forgot password?</Link></div>
      {message && <p className="form-status error" role="status">{message}</p>}
      <button className="button button-plum auth-submit" type="submit" disabled={submitting}>{submitting ? "Signing you in…" : "Log in"} <span aria-hidden="true">↗</span></button>
    </form>
  );
}
