"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";

type Message = { id: string; senderId: string; body: string; createdAt: string };
type Match = { id: string; member: { id: string; displayName: string | null; city: string | null } };

export default function Conversation({ matchId }: { matchId: string }) {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [match, setMatch] = useState<Match | null>(null);
  const [userId, setUserId] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("Loading conversation…");
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return setStatus("Messaging needs the NestJS API connection.");
    try {
      const base = apiUrl.replace(/\/$/, "");
      const [meResponse, matchesResponse, messagesResponse] = await Promise.all([
        fetch(`${base}/auth/me`, { credentials: "include" }),
        fetch(`${base}/matches`, { credentials: "include" }),
        fetch(`${base}/matches/${matchId}/messages`, { credentials: "include" }),
      ]);
      if (!meResponse.ok || !matchesResponse.ok || !messagesResponse.ok) {
        throw new Error("Sign in and make a mutual match to open this conversation.");
      }
      const [me, allMatches, thread] = await Promise.all([
        meResponse.json(),
        matchesResponse.json(),
        messagesResponse.json(),
      ]);
      const selected = (allMatches as Match[]).find((item) => item.id === matchId);
      if (!selected) throw new Error("This conversation is no longer available.");
      setUserId(me.id);
      setMatch(selected);
      setMessages(thread as Message[]);
      setStatus("");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not load conversation.");
    }
  }, [matchId]);

  useEffect(() => { void load(); }, [load]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl || !message.trim()) return;
    setSending(true);
    setStatus("");
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/matches/${matchId}/messages`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: message }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "Message could not be sent.");
      setMessages((current) => [...current, result as Message]);
      setMessage("");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Message could not be sent.");
    } finally {
      setSending(false);
    }
  }

  async function takeAction(path: string, method: "DELETE" | "POST", body?: object) {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return setStatus("Account actions need the NestJS API connection.");
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}${path}`, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "That action could not be completed.");
      router.push("/dashboard");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "That action could not be completed.");
    }
  }

  if (!match) {
    return <div className="conversation-status"><p role="status">{status}</p><Link className="text-link" href="/dashboard">Back to dashboard <span>↗</span></Link></div>;
  }

  return (
    <div className="conversation-shell">
      <header className="conversation-header">
        <div><Link href="/dashboard" className="back-link">← Dashboard</Link><h1>{match.member.displayName ?? "Everly member"}</h1><p>{match.member.city ?? "Location private"} · A mutual connection</p></div>
        <div className="conversation-actions">
          <button type="button" onClick={() => void takeAction(`/matches/${matchId}`, "DELETE")}>Unmatch</button>
          <button type="button" onClick={() => void takeAction(`/blocks/${match.member.id}`, "POST")}>Block</button>
        </div>
      </header>
      <div className="message-list" aria-live="polite">
        {messages.length ? messages.map((item) => <article className={`message-bubble${item.senderId === userId ? " own-message" : ""}`} key={item.id}><p>{item.body}</p><time>{new Date(item.createdAt).toLocaleString()}</time></article>) : <div className="conversation-empty"><span>♡</span><p>A good conversation starts with one hello.</p></div>}
      </div>
      {status && <p className="form-status error" role="status">{status}</p>}
      <form className="message-compose" onSubmit={send}><label className="sr-only" htmlFor="message-body">Write a message</label><textarea id="message-body" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={4000} rows={2} placeholder="Write something kind…" required /><button className="button button-plum" type="submit" disabled={sending || !message.trim()}>{sending ? "Sending…" : "Send"} <span>↗</span></button></form>
      <ReportMemberForm memberId={match.member.id} onStatus={setStatus} />
    </div>
  );
}

function ReportMemberForm({ memberId, onStatus }: { memberId: string; onStatus: (value: string) => void }) {
  const [reason, setReason] = useState("");

  async function report(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return onStatus("Reporting needs the NestJS API connection.");
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/reports`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportedUserId: memberId, reason }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "Report could not be submitted.");
      setReason("");
      onStatus("Your report has been sent to the moderation team.");
    } catch (error) {
      onStatus(error instanceof Error ? error.message : "Report could not be submitted.");
    }
  }

  return <form className="report-inline-form" onSubmit={report}><label htmlFor="report-reason">Need help? Report this member</label><div><input id="report-reason" value={reason} onChange={(event) => setReason(event.target.value)} minLength={5} maxLength={1000} placeholder="Briefly tell us what happened" required /><button type="submit" disabled={reason.trim().length < 5}>Report</button></div></form>;
}
