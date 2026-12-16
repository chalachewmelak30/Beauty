"use client";

import Link from "next/link";
import { useState } from "react";

export default function VerifyEmailAction({ token }: { token: string }) {
  const [message, setMessage] = useState("");
  const [verified, setVerified] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function verifyEmail() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
      setMessage("Email verification is not connected because the NestJS API is not configured.");
      return;
    }
    setSubmitting(true);
    setMessage("");
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/auth/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(typeof result.message === "string" ? result.message : "This verification link could not be used.");
        return;
      }
      setVerified(true);
      setMessage("Your email is verified. You can now sign in.");
    } catch {
      setMessage("We couldn’t reach the account service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-form">
      {message && <p className={`form-status ${verified ? "success" : "error"}`} role="status">{message}</p>}
      {verified ? (
        <Link className="button button-plum auth-submit" href="/login">Go to log in <span aria-hidden="true">↗</span></Link>
      ) : (
        <button className="button button-plum auth-submit" type="button" onClick={verifyEmail} disabled={submitting}>{submitting ? "Verifying…" : "Verify email address"} <span aria-hidden="true">↗</span></button>
      )}
    </div>
  );
}
