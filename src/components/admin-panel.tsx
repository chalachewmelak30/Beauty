"use client";

import { useCallback, useEffect, useState } from "react";

type Stats = { users: number; suspendedUsers: number; visibleProfiles: number; activeMatches: number; openReports: number; requests: number };
type Report = {
  id: string;
  reason: string;
  status: "OPEN" | "REVIEWING" | "RESOLVED" | "DISMISSED";
  createdAt: string;
  reportedUser: { id: string; isSuspended: boolean; profile: { displayName: string | null } | null } | null;
  request: { id: string; title: string; description: string } | null;
  message: { id: string; body: string; createdAt: string } | null;
};

export default function AdminPanel() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [status, setStatus] = useState("Loading moderation dashboard…");
  const [working, setWorking] = useState("");

  const load = useCallback(async () => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return setStatus("The admin dashboard needs the NestJS API connection.");
    try {
      const base = apiUrl.replace(/\/$/, "");
      const [statsResponse, reportsResponse] = await Promise.all([
        fetch(`${base}/admin/stats`, { credentials: "include" }),
        fetch(`${base}/admin/reports`, { credentials: "include" }),
      ]);
      if (!statsResponse.ok || !reportsResponse.ok) {
        if (statsResponse.status === 403 || reportsResponse.status === 403) {
          throw new Error("This area is for authorized Everly administrators.");
        }
        if (statsResponse.status === 401 || reportsResponse.status === 401) {
          throw new Error("Sign in with an administrator account to continue.");
        }
        throw new Error("Could not load the moderation dashboard.");
      }
      const [nextStats, nextReports] = await Promise.all([statsResponse.json(), reportsResponse.json()]);
      setStats(nextStats as Stats);
      setReports(nextReports as Report[]);
      setStatus("");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not load the moderation dashboard.");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function updateReport(id: string, nextStatus: Report["status"]) {
    await perform(`/admin/reports/${id}`, "PATCH", { status: nextStatus }, "Report status updated.");
  }

  async function updateSuspension(report: Report) {
    if (!report.reportedUser) return;
    await perform(`/admin/users/${report.reportedUser.id}/suspension`, "PATCH", {
      suspended: !report.reportedUser.isSuspended,
    }, report.reportedUser.isSuspended ? "Member account restored." : "Member account suspended.");
  }

  async function removeRequest(id: string) {
    await perform(`/admin/requests/${id}`, "DELETE", undefined, "Reported request removed.");
  }

  async function perform(path: string, method: "PATCH" | "DELETE", body: object | undefined, successMessage: string) {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL;
    if (!apiUrl) return setStatus("The admin dashboard needs the NestJS API connection.");
    setWorking(path);
    setStatus("");
    try {
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}${path}`, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "The moderation action failed.");
      await load();
      setStatus(successMessage);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "The moderation action failed.");
    } finally {
      setWorking("");
    }
  }

  return (
    <section className="page-shell admin-content">
      {status && <p className="dashboard-status" role="status">{status}</p>}
      {stats && <div className="dashboard-stats admin-stats">{Object.entries({
        "Active accounts": stats.users - stats.suspendedUsers,
        "Visible profiles": stats.visibleProfiles,
        "Mutual matches": stats.activeMatches,
        "Open reports": stats.openReports,
        "Relationship requests": stats.requests,
        "Suspended accounts": stats.suspendedUsers,
      }).map(([label, count]) => <article key={label}><span>{label}</span><strong>{count}</strong></article>)}</div>}
      <div className="dashboard-section-heading admin-heading"><div><span className="eyebrow">Member safety</span><h3>Reported content</h3></div><button className="text-link-button" type="button" onClick={() => void load()}>Refresh reports ↻</button></div>
      {reports.length ? <div className="admin-report-list">{reports.map((report) => <article className="admin-report" key={report.id}>
        <div className="admin-report-head"><span className={`report-status status-${report.status.toLowerCase()}`}>{report.status.toLowerCase()}</span><time>{new Date(report.createdAt).toLocaleString()}</time><code>{report.id.slice(0, 8)}</code></div>
        <p className="admin-report-reason">{report.reason}</p>
        {report.message && <blockquote><strong>Reported message</strong><br />{report.message.body}</blockquote>}
        {report.request && <blockquote><strong>{report.request.title}</strong><br />{report.request.description}</blockquote>}
        {report.reportedUser && <div className="admin-report-user"><span>Member: {report.reportedUser.profile?.displayName ?? "Everly member"}</span><button type="button" disabled={working !== ""} onClick={() => void updateSuspension(report)}>{report.reportedUser.isSuspended ? "Restore account" : "Suspend account"}</button></div>}
        {report.request && <div className="admin-report-user"><span>Reported relationship request</span><button type="button" disabled={working !== ""} onClick={() => void removeRequest(report.request!.id)}>Remove request</button></div>}
        <label className="report-review-label">Review status
          <select value={report.status} disabled={working !== ""} onChange={(event) => void updateReport(report.id, event.target.value as Report["status"])}>
            <option value="OPEN">Open</option><option value="REVIEWING">Reviewing</option><option value="RESOLVED">Resolved</option><option value="DISMISSED">Dismissed</option>
          </select>
        </label>
      </article>)}</div> : !status && <p className="dashboard-empty">There are no reports to review.</p>}
    </section>
  );
}
