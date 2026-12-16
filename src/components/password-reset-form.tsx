"use client";

import { FormEvent, useState } from "react";

export default function PasswordResetForm() {
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
      setMessage("Password reset isn’t available yet because the account service is not configured.");
      return;
    }
    const email = new FormData(event.currentTarget).get("email");
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/auth/password/forgot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        setMessage("We couldn’t submit that request. Please try again later.");
        return;
      }
      setMessage("If an account exists for that email, a reset link will be sent.");
    } catch {
      setMessage("We couldn’t reach the account service. Please try again later.");
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>
      {message && <p className="form-status" role="status">{message}</p>}
      <button className="button button-plum auth-submit" type="submit">Send reset link <span aria-hidden="true">↗</span></button>
    </form>
  );
}
