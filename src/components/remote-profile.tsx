"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { intentionLabel } from "@/lib/members";

type PublicProfile = {
  id: string;
  displayName: string | null;
  age: number | null;
  city: string | null;
  gender: string | null;
  introduction: string | null;
  relationshipGoals: string[];
  interests: string[];
  education: string | null;
  photoUrl: string | null;
  photos: Array<{ id: string; url: string; isMain: boolean }>;
};

const placeholderImage = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85";

export default function RemoteProfile({ id }: { id: string }) {
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [status, setStatus] = useState("Loading profile…");
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return setStatus("This member profile needs the NestJS API connection.");
    fetch(`${apiUrl.replace(/\/$/, "")}/profiles/${id}`)
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "Profile could not be loaded.");
        setProfile(result as PublicProfile);
        setStatus("");
      })
      .catch((error: unknown) => setStatus(error instanceof Error ? error.message : "Profile could not be loaded."));
  }, [id]);

  async function sendInterest() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return setActionMessage("Interest needs the NestJS API connection.");
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/likes/${id}`, {
        method: "POST",
        credentials: "include",
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "Interest could not be sent.");
      setActionMessage(result.matched ? "It’s a mutual match!" : "Interest sent.");
    } catch (error) {
      setActionMessage(error instanceof Error ? error.message : "Interest could not be sent.");
    }
  }

  if (!profile) {
    return <div className="conversation-status"><p role="status">{status}</p><Link className="text-link" href="/discover">Back to discover <span>↗</span></Link></div>;
  }

  return (
    <>
      <Link href="/discover" className="back-link">← Back to discover</Link>
      <div className="profile-layout">
        <div className="profile-main-photo"><Image src={profile.photoUrl || placeholderImage} alt={profile.displayName ?? "Everly member"} fill priority sizes="(max-width: 760px) 100vw, 48vw" /><span className="profile-photo-label">A little glimpse of {profile.displayName ?? "this member"}</span></div>
        <section className="profile-details">
          <span className="eyebrow">Someone worth knowing</span>
          <h1>{profile.displayName ?? "Everly member"}{profile.age !== null ? <span>, {profile.age}</span> : null}</h1>
          <p className="profile-location">⌖ {profile.city ?? "Location private"}{profile.gender ? ` · ${profile.gender.toLowerCase().replaceAll("_", " ")}` : ""}</p>
          {profile.relationshipGoals[0] && <span className="request-intention profile-intention">{intentionLabel(profile.relationshipGoals[0])}</span>}
          <div className="profile-divider" />
          <h2>A little about me</h2>
          <p className="profile-bio">{profile.introduction || "This member hasn’t added an introduction yet."}</p>
          {profile.education && <><h2>Education</h2><p className="profile-bio">{profile.education}</p></>}
          <h2>Things I love</h2>
          <div className="member-tags profile-tags">{profile.interests.map((interest) => <span key={interest}>{interest}</span>)}</div>
          <div className="profile-privacy-note"><span aria-hidden="true">♡</span><p>Personal contact details stay private. Everly lets you choose what you share and when.</p></div>
          <button type="button" className="button button-plum profile-interest" onClick={() => void sendInterest()}>Send interest <span aria-hidden="true">♡</span></button>
          {actionMessage && <p className="form-status" role="status">{actionMessage}</p>}
        </section>
      </div>
      {profile.photos.some((photo) => !photo.isMain) && <div className="profile-gallery">{profile.photos.filter((photo) => !photo.isMain).map((photo) => <div className="profile-gallery-item" key={photo.id}><Image src={photo.url} alt={`${profile.displayName ?? "Member"} profile photo`} fill sizes="(max-width: 720px) 45vw, 220px" /></div>)}</div>}
    </>
  );
}
