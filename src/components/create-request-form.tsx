"use client";

import { FormEvent, useState } from "react";

export default function CreateRequestForm() {
  const [message, setMessage] = useState("");
  const [complete, setComplete] = useState(false);
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) {
      setMessage("Posting requests needs the NestJS API connection.");
      return;
    }
    const form = event.currentTarget;
    const values = new FormData(form);
    const minAge = Number(values.get("preferredMinAge"));
    const maxAge = Number(values.get("preferredMaxAge"));
    if (minAge > maxAge) {
      setMessage("The minimum age must be less than or equal to the maximum age.");
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/requests`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: values.get("title"),
          description: values.get("description"),
          preferredMinAge: minAge,
          preferredMaxAge: maxAge,
          preferredLocation: values.get("preferredLocation"),
          intention: values.get("intention"),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(typeof result.message === "string" ? result.message : "The request could not be published.");
        return;
      }
      form.reset();
      setComplete(true);
      setMessage("Your relationship request has been published.");
    } catch {
      setMessage("We couldn’t reach the request service. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="auth-form request-form" onSubmit={submit}>
      <label>Post title<input name="title" placeholder="A thoughtful title for your request" minLength={5} maxLength={100} required /></label>
      <label>What kind of connection are you hoping to find?<textarea name="description" rows={6} placeholder="Share a little about what matters to you…" minLength={20} maxLength={1500} required /></label>
      <div className="form-row">
        <label>Minimum age<input name="preferredMinAge" type="number" min={18} max={99} defaultValue={25} required /></label>
        <label>Maximum age<input name="preferredMaxAge" type="number" min={18} max={99} defaultValue={40} required /></label>
      </div>
      <label>Preferred location (optional)<input name="preferredLocation" maxLength={100} placeholder="City or region" /></label>
      <label>Relationship intention
        <select name="intention" defaultValue="SERIOUS_RELATIONSHIP" required>
          <option value="SERIOUS_RELATIONSHIP">Serious relationship</option>
          <option value="MARRIAGE">Marriage-minded</option>
          <option value="FRIENDSHIP_LEADING_TO_RELATIONSHIP">Friendship leading to a relationship</option>
        </select>
      </label>
      {message && <p className={`form-status ${complete ? "success" : "error"}`} role="status">{message}</p>}
      <button className="button button-plum auth-submit" type="submit" disabled={saving}>{saving ? "Publishing…" : "Publish relationship request"} <span aria-hidden="true">↗</span></button>
    </form>
  );
}
