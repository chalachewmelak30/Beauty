"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import PhotoManager from "@/components/photo-manager";

type MemberSummary = { id: string; displayName: string | null; city: string | null; photoUrl?: string | null };
type ProfileData = {
  displayName: string | null;
  city: string | null;
  introduction: string | null;
  relationshipGoals: string[];
  interests: string[];
  education: string | null;
  showAge: boolean;
  showGender: boolean;
  isVisible: boolean;
};
type RequestItem = { id: string; title: string; createdAt: string };
type MatchItem = { id: string; member: MemberSummary };

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) throw new Error("The member dashboard needs NEXT_PUBLIC_API_URL to connect to the NestJS API.");
  const response = await fetch(`${apiUrl.replace(/\/$/, "")}${path}`, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(typeof result.message === "string" ? result.message : "The member service returned an error.");
  }
  return result as T;
}

export default function DashboardPanel() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [likes, setLikes] = useState<MemberSummary[]>([]);
  const [status, setStatus] = useState("Loading your account…");
  const [saving, setSaving] = useState(false);
  const [account, setAccount] = useState<{ fullName: string; role: string } | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      const [me, myProfile, myRequests, myMatches, receivedLikes] = await Promise.all([
        apiRequest<{ fullName: string; role: string }>("/auth/me"),
        apiRequest<ProfileData>("/profiles/me"),
        apiRequest<RequestItem[]>("/requests/mine"),
        apiRequest<MatchItem[]>("/matches"),
        apiRequest<MemberSummary[]>("/likes/received"),
      ]);
      setAccount(me);
      setProfile(myProfile);
      setRequests(myRequests);
      setMatches(myMatches);
      setLikes(receivedLikes);
      setStatus("");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not load your account.");
    }
  }, []);

  useEffect(() => { void loadDashboard(); }, [loadDashboard]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;
    const formData = new FormData(event.currentTarget);
    const interests = String(formData.get("interests") ?? "").split(",").map((item) => item.trim()).filter(Boolean);
    const relationshipGoals = String(formData.get("relationshipGoals") ?? "").split(",").map((item) => item.trim()).filter(Boolean);
    setSaving(true);
    setStatus("");
    try {
      const updated = await apiRequest<ProfileData>("/profiles/me", {
        method: "PATCH",
        body: JSON.stringify({
          displayName: formData.get("displayName"),
          city: formData.get("city"),
          introduction: formData.get("introduction"),
          education: formData.get("education") || null,
          interests,
          relationshipGoals,
          showAge: formData.get("showAge") === "on",
          showGender: formData.get("showGender") === "on",
          isVisible: formData.get("isVisible") === "on",
        }),
      });
      setProfile(updated);
      setStatus("Your profile settings have been saved.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  async function removeRequest(id: string) {
    try {
      await apiRequest(`/requests/${id}`, { method: "DELETE" });
      setRequests((current) => current.filter((request) => request.id !== id));
      setStatus("Relationship request removed.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not remove the request.");
    }
  }

  async function logOut() {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
      router.push("/login");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not sign out.");
    }
  }

  if (!account || !profile) {
    return (
      <section className="page-shell dashboard-load">
        <p role="status">{status}</p>
        {status.includes("sign in") || status.includes("session") ? <Link className="button button-plum" href="/login">Log in to continue</Link> : null}
      </section>
    );
  }

  return (
    <section className="page-shell dashboard-layout">
      <aside className="dashboard-sidebar">
        <div className="dashboard-user"><span className="dashboard-user-avatar">{profile.displayName?.slice(0, 1) ?? "♡"}</span><strong>{account.fullName}</strong><span>Member account</span></div>
        <a href="#profile-settings">Profile settings</a>
        <a href="#connections">Likes & matches</a>
        <a href="#my-requests">My requests</a>
        <Link href="/requests/new">Write a relationship request ↗</Link>
        {account.role === "ADMIN" && <Link href="/admin">Moderation dashboard ↗</Link>}
        <button type="button" onClick={logOut}>Sign out</button>
      </aside>
      <div className="dashboard-main">
        <div className="dashboard-welcome"><div><span className="eyebrow">A good place to begin</span><h2>Welcome, {profile.displayName || account.fullName.split(" ")[0]}.</h2><p>Small updates can make a big difference in the people you meet.</p></div><Link href="/discover" className="text-link">Explore people <span>↗</span></Link></div>
        {status && <p className="dashboard-status" role="status">{status}</p>}
        <div className="dashboard-stats" id="connections">
          <article><span>People interested</span><strong>{likes.length}</strong><small>They sent a little interest</small></article>
          <article><span>Mutual connections</span><strong>{matches.length}</strong><small>Ready for a conversation</small></article>
          <article><span>Your requests</span><strong>{requests.length}</strong><small>What you’re looking for</small></article>
        </div>
        <section className="dashboard-card" id="profile-settings">
          <div className="dashboard-section-heading"><div><span className="eyebrow">Your public story</span><h3>Profile settings</h3></div><span className={profile.isVisible ? "visibility-pill visible" : "visibility-pill"}>{profile.isVisible ? "Visible to members" : "Private draft"}</span></div>
          <form className="auth-form dashboard-form" onSubmit={saveProfile}>
            <div className="form-row">
              <label>Display name<input name="displayName" defaultValue={profile.displayName ?? ""} maxLength={60} required /></label>
              <label>City or region<input name="city" defaultValue={profile.city ?? ""} maxLength={100} required /></label>
            </div>
            <label>Introduction<textarea name="introduction" defaultValue={profile.introduction ?? ""} maxLength={1200} rows={4} required /></label>
            <div className="form-row">
              <label>Interests <small>Separate with commas</small><input name="interests" defaultValue={profile.interests.join(", ")} /></label>
              <label>Relationship goals <small>Separate with commas</small><input name="relationshipGoals" defaultValue={profile.relationshipGoals.join(", ")} /></label>
            </div>
            <label>Education (optional)<input name="education" defaultValue={profile.education ?? ""} maxLength={120} /></label>
            <div className="dashboard-privacy-controls">
              <label className="consent-check"><input type="checkbox" name="showAge" defaultChecked={profile.showAge} /><span>Show my age on my public profile</span></label>
              <label className="consent-check"><input type="checkbox" name="showGender" defaultChecked={profile.showGender} /><span>Show my gender on my public profile</span></label>
              <label className="consent-check"><input type="checkbox" name="isVisible" defaultChecked={profile.isVisible} /><span>Make my profile visible to other members</span></label>
            </div>
            <button type="submit" className="button button-plum" disabled={saving}>{saving ? "Saving…" : "Save profile settings"} <span>↗</span></button>
          </form>
        </section>
        <PhotoManager />
        <div className="dashboard-columns">
          <section className="dashboard-card" id="my-requests">
            <div className="dashboard-section-heading"><div><span className="eyebrow">Your words</span><h3>Relationship requests</h3></div><Link href="/requests/new" className="text-link">Write one <span>↗</span></Link></div>
            {requests.length ? requests.map((request) => <article className="dashboard-list-item" key={request.id}><div><strong>{request.title}</strong><small>{new Date(request.createdAt).toLocaleDateString()}</small></div><button type="button" onClick={() => void removeRequest(request.id)} aria-label={`Remove ${request.title}`}>Remove</button></article>) : <p className="dashboard-empty">You haven’t shared a request yet.</p>}
          </section>
          <section className="dashboard-card">
            <div className="dashboard-section-heading"><div><span className="eyebrow">Mutual connections</span><h3>Your matches</h3></div></div>
            {matches.length ? matches.map((match) => <article className="dashboard-list-item" key={match.id}><div><strong>{match.member.displayName ?? "Everly member"}</strong><small>{match.member.city ?? "Location private"}</small></div><Link className="text-link" href={`/messages/${match.id}`}>Message ↗</Link></article>) : <p className="dashboard-empty">Your mutual connections will appear here.</p>}
          </section>
        </div>
        <section className="dashboard-card">
          <div className="dashboard-section-heading"><div><span className="eyebrow">A little interest</span><h3>People who liked you</h3></div></div>
          {likes.length ? likes.map((like) =>           <article className="dashboard-list-item" key={like.id}><div><strong>{like.displayName ?? "Everly member"}</strong><small>{like.city ?? "Location private"}</small></div><Link href={`/profiles/${like.id}`} className="text-link">View profile ↗</Link></article>) : <p className="dashboard-empty">When someone sends interest, you’ll see them here.</p>}
        </section>
        <AccountDeletion onStatus={setStatus} />
      </div>
    </section>
  );
}

function AccountDeletion({ onStatus }: { onStatus: (message: string) => void }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function deleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return onStatus("Account deletion needs the NestJS API connection.");
    const password = new FormData(event.currentTarget).get("password");
    setSubmitting(true);
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/auth/account`, {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "Account deletion failed.");
      router.push("/");
    } catch (error) {
      onStatus(error instanceof Error ? error.message : "Account deletion failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="dashboard-card delete-account-card">
      <div className="dashboard-section-heading"><div><span className="eyebrow">Your account is yours</span><h3>Delete account</h3></div><button type="button" className="delete-toggle" onClick={() => setOpen((value) => !value)}>{open ? "Cancel" : "Manage"}</button></div>
      <p className="dashboard-empty">Deleting your account permanently removes your profile and associated account data.</p>
      {open && <form className="delete-confirm-form" onSubmit={deleteAccount}><label>Confirm your password<input name="password" type="password" autoComplete="current-password" required /></label><button className="button button-plum" type="submit" disabled={submitting}>{submitting ? "Deleting…" : "Permanently delete my account"}</button></form>}
    </section>
  );
}
