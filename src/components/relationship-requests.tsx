"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { intentionLabel, members, requests as previewRequests } from "@/lib/members";

type Request = {
  id: string;
  title: string;
  description: string;
  preferredMinAge: number;
  preferredMaxAge: number;
  preferredLocation: string | null;
  intention: string;
  createdAt: string;
  author: { displayName: string; city: string | null };
  photoUrls: string[];
};

const preview = previewRequests.map((item) => ({
  id: item.id,
  title: item.intention,
  description: item.text,
  preferredMinAge: 25,
  preferredMaxAge: 40,
  preferredLocation: item.city,
  intention: "SERIOUS_RELATIONSHIP",
  createdAt: "",
  author: { displayName: item.name, city: item.city },
  photoUrls: [item.image],
}));

export default function RelationshipRequests() {
  const [items, setItems] = useState<Request[]>(preview);
  const [isPreview, setIsPreview] = useState(true);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return;
    setItems([]);
    setIsPreview(false);
    fetch(`${apiUrl.replace(/\/$/, "")}/requests`)
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "Relationship requests could not be loaded.");
        setItems(result as Request[]);
        setIsPreview(false);
      })
      .catch((error: unknown) => setStatus(error instanceof Error ? error.message : "Relationship requests could not be loaded."));
  }, []);

  return (
    <section className="page-shell request-list">
      {status && <p className="dashboard-status" role="status">{status}</p>}
      {items.map((request) => {
        const sample = previewRequests.find((item) => item.id === request.id);
        const image = request.photoUrls[0] ?? sample?.image ?? members[0].image;
        const date = request.createdAt ? new Date(request.createdAt).toLocaleDateString() : "Preview";
        return (
          <article className="request-card request-card-large" key={request.id}>
            <div className="request-card-top">
              <div className="request-avatar request-avatar-large"><Image src={image} alt="" fill sizes="64px" /></div>
              <div><strong>{request.author.displayName}</strong><span>{request.author.city ?? "Location private"} <i>·</i> {date}</span></div>
              <span className="request-intention">{intentionLabel(request.intention)}</span>
            </div>
            <h2 className="request-title">{request.title}</h2>
            <p>“{request.description}”</p>
            <div className="request-card-bottom"><span>Ages {request.preferredMinAge}–{request.preferredMaxAge}{request.preferredLocation ? ` · ${request.preferredLocation}` : ""}</span><Link href="/register" className="request-reply">Send interest <span aria-hidden="true">↗</span></Link></div>
          </article>
        );
      })}
      {!items.length && !status && <div className="empty-results"><span>♡</span><h3>No relationship requests yet.</h3><p>Come back soon for something thoughtful.</p></div>}
      {isPreview && <div className="request-end-note"><span aria-hidden="true">✦</span><p>Preview requests only — real posts appear once the API is configured.</p></div>}
    </section>
  );
}
