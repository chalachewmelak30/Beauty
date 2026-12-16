"use client";

import { useEffect, useMemo, useState } from "react";
import MemberCard from "@/components/member-card";
import { intentionLabel, members, type Member } from "@/lib/members";

export default function DiscoverPeople() {
  const [query, setQuery] = useState("");
  const [intention, setIntention] = useState("Any intention");
  const [minimumAge, setMinimumAge] = useState("");
  const [maximumAge, setMaximumAge] = useState("");
  const [apiMembers, setApiMembers] = useState<Member[] | null>(null);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return;
    if ((minimumAge && Number(minimumAge) < 18) || (maximumAge && Number(maximumAge) < 18)) {
      setError("Age filters must be 18 or older.");
      return;
    }
    if (minimumAge && maximumAge && Number(minimumAge) > Number(maximumAge)) {
      setError("Minimum age cannot be greater than maximum age.");
      return;
    }
    const params = new URLSearchParams();
    if (minimumAge) params.set("minAge", minimumAge);
    if (maximumAge) params.set("maxAge", maximumAge);
    if (intention !== "Any intention") params.set("intention", intention);
    setLoading(true);
    setError("");
    fetch(`${apiUrl.replace(/\/$/, "")}/profiles${params.size ? `?${params}` : ""}`)
      .then(async (response) => {
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "Profiles could not be loaded.");
        const resultProfiles = result as Array<{
          id: string;
          displayName: string | null;
          age: number | null;
          city: string | null;
          introduction: string | null;
          relationshipGoals: string[];
          interests: string[];
          photoUrl: string | null;
        }>;
        setApiMembers(resultProfiles.map((profile) => ({
          id: profile.id,
          name: profile.displayName ?? "Everly member",
          age: profile.age,
          city: profile.city ?? "Location private",
          occupation: null,
          intention: profile.relationshipGoals[0] ? intentionLabel(profile.relationshipGoals[0]) : "Open to a meaningful connection",
          interests: profile.interests,
          bio: profile.introduction ?? "",
          image: profile.photoUrl ?? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85",
        })));
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Profiles could not be loaded."))
      .finally(() => setLoading(false));
    fetch(`${apiUrl.replace(/\/$/, "")}/likes/sent`, { credentials: "include" })
      .then(async (response) => response.ok ? response.json() as Promise<string[]> : [])
      .then((ids) => setLikedIds(ids))
      .catch(() => setLikedIds([]));
  }, [intention, maximumAge, minimumAge]);

  const results = useMemo(() => {
    const min = minimumAge ? Number(minimumAge) : 18;
    const max = maximumAge ? Number(maximumAge) : 99;
    const normalizedQuery = query.trim().toLowerCase();
    return (apiMembers ?? members).filter((member) => {
      const matchesSearch = !normalizedQuery
        || `${member.name} ${member.city} ${member.occupation ?? ""} ${member.interests.join(" ")}`.toLowerCase().includes(normalizedQuery);
      const matchesIntention = intention === "Any intention" || member.intention === intention || member.intention === intentionLabel(intention);
      const hasAgeFilter = Boolean(minimumAge || maximumAge);
      const matchesAge = member.age === null
        ? !hasAgeFilter
        : member.age >= min && member.age <= max;
      return matchesSearch && matchesIntention && matchesAge;
    });
  }, [apiMembers, intention, maximumAge, minimumAge, query]);

  return (
    <section className="page-shell discover-content">
      <div className="discover-toolbar">
        <label className="search-field">
          <span aria-hidden="true">⌕</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, city, or interest" aria-label="Search members" />
        </label>
        <div className="filter-field">
          <label htmlFor="intention-filter">Looking for</label>
          <select id="intention-filter" value={intention} onChange={(event) => setIntention(event.target.value)}>
            <option>Any intention</option>
            <option value="SERIOUS_RELATIONSHIP">A serious relationship</option>
            <option value="MARRIAGE">Marriage-minded</option>
            <option value="FRIENDSHIP_LEADING_TO_RELATIONSHIP">Friendship leading to love</option>
          </select>
        </div>
        <div className="age-filter">
          <label htmlFor="min-age">Age</label>
          <input id="min-age" type="number" min="18" max="99" placeholder="18" value={minimumAge} onChange={(event) => setMinimumAge(event.target.value)} aria-label="Minimum age" />
          <span>to</span>
          <input type="number" min="18" max="99" placeholder="99" value={maximumAge} onChange={(event) => setMaximumAge(event.target.value)} aria-label="Maximum age" />
        </div>
      </div>
      <div className="discover-results-heading">
        <h2>People to know <span>({results.length})</span></h2>
        <span>{apiMembers ? "Everly members" : "Profiles are examples for this early preview"}</span>
      </div>
      {loading ? <div className="empty-results"><p>Looking for people who share your intention…</p></div> : error ? <div className="empty-results"><p role="status">{error}</p></div> : results.length > 0 ? (
        <div className="member-grid discover-grid">
          {results.map((member) => <MemberCard key={member.id} member={member} initialLiked={likedIds.includes(member.id)} />)}
        </div>
      ) : (
        <div className="empty-results">
          <span aria-hidden="true">♡</span>
          <h3>No one quite matches those filters.</h3>
          <p>Try a different search or widen your age range.</p>
          <button type="button" className="text-link-button" onClick={() => { setQuery(""); setIntention("Any intention"); setMinimumAge(""); setMaximumAge(""); }}>Clear all filters</button>
        </div>
      )}
    </section>
  );
}
