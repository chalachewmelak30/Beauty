"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Member } from "@/lib/members";

export default function MemberCard({ member, initialLiked = false }: { member: Member; initialLiked?: boolean }) {
  const [liked, setLiked] = useState(initialLiked);
  const [notice, setNotice] = useState("");

  useEffect(() => { setLiked(initialLiked); }, [initialLiked]);

  async function toggleLike() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(member.id)) {
      setLiked((current) => !current);
      setNotice("Preview only — sample interest isn’t saved.");
      return;
    }

    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/likes/${member.id}`, {
        method: liked ? "DELETE" : "POST",
        credentials: "include",
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setNotice(typeof result.message === "string" ? result.message : "Interest could not be sent.");
        return;
      }
      setLiked((current) => !current);
      setNotice(result.matched ? "It’s a mutual match!" : liked ? "Interest removed." : "Interest sent.");
    } catch {
      setNotice("We couldn’t reach the interest service.");
    }
  }

  return (
    <article className="member-card">
      <Link className="member-photo-link" href={`/profiles/${member.id}`} aria-label={`View ${member.name}'s profile`}>
        <div className="member-photo">
          <Image
            src={member.image}
            alt={`${member.name}${member.age ? `, ${member.age}` : ""}`}
            fill
            sizes="(max-width: 720px) 85vw, (max-width: 1100px) 42vw, 25vw"
            style={{ objectPosition: member.imagePosition ?? "center" }}
          />
          {member.online && <span className="online-pill"><span /> Active now</span>}
        </div>
      </Link>
      <button
        className={`heart-button${liked ? " is-liked" : ""}`}
        type="button"
        aria-label={liked ? `Remove ${member.name} from your likes` : `Like ${member.name}`}
        aria-pressed={liked}
        onClick={() => void toggleLike()}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.4 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></svg>
      </button>
      <div className="member-card-copy">
        <div className="member-title-row">
          <h3>{member.name}{member.age ? `, ${member.age}` : ""}</h3>
          <span className="member-distance" aria-label={`Lives in ${member.city}`}>⌖ {member.city}</span>
        </div>
        {member.occupation && <p className="member-occupation">{member.occupation}</p>}
        <div className="member-tags">
          {member.interests.slice(0, 3).map((interest) => <span key={interest}>{interest}</span>)}
        </div>
        {notice && <span className="member-notice" role="status">{notice}</span>}
      </div>
    </article>
  );
}
