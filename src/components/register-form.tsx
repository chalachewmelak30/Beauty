"use client";

import { FormEvent, useState } from "react";

type FormStatus = { kind: "error" | "success"; message: string } | null;

function isAdult(dateOfBirth: string) {
  const birth = new Date(`${dateOfBirth}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return false;
  const cutoff = new Date();
  cutoff.setFullYear(cutoff.getFullYear() - 18);
  return birth <= cutoff;
}

export default function RegisterForm() {
  const [status, setStatus] = useState<FormStatus>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    const form = event.currentTarget;
    const values = new FormData(form);
    const dateOfBirth = String(values.get("dateOfBirth") ?? "");

    if (!isAdult(dateOfBirth)) {
      setStatus({ kind: "error", message: "You must be at least 18 years old to create an account." });
      return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
      setStatus({ kind: "error", message: "Account creation is not connected yet. Configure the NestJS API to enable registration. Your details have not been sent or saved." });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          fullName: values.get("fullName"),
          email: values.get("email"),
          phone: values.get("phone"),
          dateOfBirth,
          gender: values.get("gender"),
          password: values.get("password"),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus({ kind: "error", message: typeof result.message === "string" ? result.message : "We couldn’t create your account. Please check your details and try again." });
        return;
      }
      form.reset();
      setStatus({ kind: "success", message: "Your account request was received. Check your inbox for a verification link before signing in." });
    } catch {
      setStatus({ kind: "error", message: "We couldn’t reach the account service. Please try again in a moment." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <label>Full name<input name="fullName" autoComplete="name" placeholder="Your name" required maxLength={80} /></label>
      <div className="form-row">
        <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" placeholder="+1 (555) 000-0000" required /></label>
      </div>
      <div className="form-row">
        <label>Date of birth<input name="dateOfBirth" type="date" autoComplete="bday" required /></label>
        <label>Gender
          <select name="gender" defaultValue="" required>
            <option value="" disabled>Select one</option>
            <option value="WOMAN">Woman</option>
            <option value="MAN">Man</option>
            <option value="NON_BINARY">Non-binary</option>
            <option value="SELF_DESCRIBED">I describe myself</option>
            <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
          </select>
        </label>
      </div>
      <label>Password<input name="password" type="password" autoComplete="new-password" minLength={10} placeholder="At least 10 characters" required /></label>
      <label className="consent-check"><input name="terms" type="checkbox" required /><span>I agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.</span></label>
      {status && <p className={`form-status ${status.kind}`} role="status">{status.message}</p>}
      <button className="button button-plum auth-submit" type="submit" disabled={submitting}>{submitting ? "Creating your account…" : "Create account"} <span aria-hidden="true">↗</span></button>
    </form>
  );
}
