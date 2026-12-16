"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function ResetPasswordForm({ token }: { token: string }) {
  const [message, setMessage] = useState("");
  const [complete, setComplete] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
      setMessage("Password reset is not connected because the NestJS API is not configured.");
      return;
    }
    const password = new FormData(event.currentTarget).get("password");
    setSubmitting(true);
    setMessage("");
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/auth/password/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(typeof result.message === "string" ? result.message : "We couldn’t reset your password. Request a new link and try again.");
        return;
      }
      setComplete(true);
      setMessage("Your password has been updated. Please sign in with the new password.");
    } catch {
      setMessage("We couldn’t reach the account service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (complete) {
    return (
      <div className="auth-form">
        <p className="form-status success" role="status">{message}</p>
        <Link className="button button-plum auth-submit" href="/login">Go to log in <span aria-hidden="true">↗</span></Link>
      </div>
    );
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <label>New password<input name="password" type="password" autoComplete="new-password" minLength={10} maxLength={128} placeholder="At least 10 characters" required /></label>
      {message && <p className="form-status error" role="status">{message}</p>}
      <button className="button button-plum auth-submit" type="submit" disabled={submitting}>{submitting ? "Updating password…" : "Update password"} <span aria-hidden="true">↗</span></button>
    </form>
  );
}
