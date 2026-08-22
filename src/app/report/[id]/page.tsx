"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams }                         from "next/navigation";
import Link                                  from "next/link";
import {
  ArrowLeft, MapPin, Calendar, User, Mail, Phone,
  CheckCircle2, XCircle, AlertCircle,
  ExternalLink, RefreshCw, Tag, Bell, Send, Check, Sparkles, MessageSquare
} from "lucide-react";
import { ConfidenceMeter }             from "@/components/ConfidenceMeter";
import { ReportItem, formatRelativeTime } from "@/components/ReportCard";

/* ── Types ──────────────────────────────────────────────── */
interface MatchItem {
  id: string;
  matchId: string;
  lostReportId: string;
  foundReportId: string;
  confidenceScore: number;
  explanation: string;
  status: "suggested" | "confirmed" | "rejected";
  details?: {
    textScore: number;
    locationScore: number;
    categoryScore: number;
    timeScore: number;
    sharedKeywords: string[];
    timeDifferenceHours: number;
    sameCategory: boolean;
    locationMatch: boolean;
  };
  oppositeReport: ReportItem;
  createdAt: string;
}

/* ── Skeleton for a match card ───────────────────────────── */
function MatchSkeleton() {
  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: 12,
        padding: 20,
        display: "flex",
        gap: 16,
      }}
    >
      <div className="skeleton" style={{ width: 80, height: 80, borderRadius: 10, flexShrink: 0 }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="skeleton" style={{ width: "40%", height: 12 }} />
        <div className="skeleton" style={{ width: "75%", height: 16 }} />
        <div className="skeleton" style={{ width: "100%", height: 12 }} />
        <div className="skeleton" style={{ width: "60%", height: 12 }} />
      </div>
      <div className="skeleton" style={{ width: 100, height: 100, borderRadius: "50%", flexShrink: 0 }} />
    </div>
  );
}

/* ── Toast ───────────────────────────────────────────────── */
function Toast({ type, message, onDismiss }: { type: "success" | "error"; message: string; onDismiss: () => void }) {
  return (
    <div
      className={`toast ${type === "success" ? "toast-success" : "toast-error"} animate-in`}
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
      role="status"
      aria-live="polite"
    >
      {type === "success"
        ? <CheckCircle2 style={{ width: 18, height: 18, color: "var(--found)", flexShrink: 0 }} />
        : <AlertCircle  style={{ width: 18, height: 18, color: "#E03E2D",      flexShrink: 0 }} />
      }
      <span style={{ flex: 1, fontWeight: 600 }}>{message}</span>
      <button
        onClick={onDismiss}
        style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)", padding: 4, fontSize: 16 }}
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────── */
export default function ReportDetailPage() {
  const params = useParams();
  const id     = params?.id as string;

  const [report,        setReport]        = useState<ReportItem | null>(null);
  const [matches,       setMatches]       = useState<MatchItem[]>([]);
  const [loadingReport, setLoadingReport] = useState(true);
  const [loadingMatches,setLoadingMatches]= useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [sendingNotif,  setSendingNotif]  = useState(false);
  const [notifReceipt,  setNotifReceipt]  = useState<{ channel: string; content: string; timestamp: string } | null>(null);
  const [notification,  setNotification]  = useState<{ type: "success" | "error"; message: string } | null>(null);

  /* Fetch report */
  const fetchReport = useCallback(async () => {
    if (!id) return;
    setLoadingReport(true);
    try {
      const res  = await fetch(`/api/reports/${id}`);
      const data = await res.json();
      setReport(data.success && data.report ? data.report : null);
    } finally {
      setLoadingReport(false);
    }
  }, [id]);

  /* Fetch matches */
  const fetchMatches = useCallback(async () => {
    if (!id) return;
    setLoadingMatches(true);
    try {
      const res  = await fetch(`/api/reports/${id}/matches`);
      const data = await res.json();
      if (data.success && Array.isArray(data.matches)) setMatches(data.matches);
    } finally {
      setLoadingMatches(false);
    }
  }, [id]);

  useEffect(() => { fetchReport(); fetchMatches(); }, [fetchReport, fetchMatches]);

  /* Actions: Confirm Match */
  const handleConfirmMatch = async (matchId: string, oppReport?: ReportItem) => {
    setActionLoading(matchId);
    try {
      const res  = await fetch(`/api/matches/${matchId}/confirm`, { method: "POST" });
      const data = await res.json();
      if (res.ok && data.success) {
        setNotification({ type: "success", message: "Match confirmed! The owner has been notified." });
        setReport((prev) => prev ? { ...prev, status: "matched" } : prev);
        setMatches((prev) => prev.map((m) => m.matchId === matchId ? { ...m, status: "confirmed" } : m));

        // Auto dispatch simulated message
        if (report?.type === "lost") {
          sendOwnerNotification(oppReport?.reporterName, oppReport?.reporterContact, oppReport?.location);
        }
      } else throw new Error(data.error || "Confirm failed");
    } catch (err: any) {
      setNotification({ type: "error", message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  /* Actions: Reject Match */
  const handleRejectMatch = async (matchId: string) => {
    setActionLoading(matchId);
    try {
      const res  = await fetch(`/api/matches/${matchId}/reject`, { method: "POST" });
      const data = await res.json();
      if (res.ok && data.success) {
        setNotification({ type: "success", message: "Match marked as not a match." });
        setMatches((prev) => prev.map((m) => m.matchId === matchId ? { ...m, status: "rejected" } : m));
      } else throw new Error(data.error || "Reject failed");
    } catch (err: any) {
      setNotification({ type: "error", message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  /* Dispatch manual notification/message to owner */
  const sendOwnerNotification = async (finderName?: string, finderContact?: string, location?: string) => {
    if (!id || !report) return;
    setSendingNotif(true);
    try {
      const res = await fetch(`/api/reports/${id}/notify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          finderName: finderName || "Campus Finder",
          finderContact: finderContact || "Campus Lost & Found desk",
          foundLocation: location || report.location,
        }),
      });
      const data = await res.json();
      if (data.success && data.notification) {
        setNotifReceipt(data.notification);
        setNotification({
          type: "success",
          message: `Direct message dispatched to ${report.reporterName} (${report.reporterContact})!`,
        });
      }
    } catch (err: any) {
      setNotification({ type: "error", message: "Failed to dispatch message notification." });
    } finally {
      setSendingNotif(false);
    }
  };

  /* Loading state */
  if (loadingReport) {
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
        }}
      >
        <div className="mx-auto px-4 sm:px-6 lg:px-8 w-full" style={{ maxWidth: 1000 }}>
          <div className="skeleton" style={{ width: 120, height: 14, marginBottom: 20 }} />
          <div className="card" style={{ padding: 28, display: "flex", gap: 24, overflow: "hidden" }}>
            <div className="skeleton" style={{ width: 200, height: 220, borderRadius: 10, flexShrink: 0 }} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
              <div className="skeleton" style={{ width: "30%", height: 12 }} />
              <div className="skeleton" style={{ width: "70%", height: 24 }} />
              <div className="skeleton" style={{ width: "100%", height: 14 }} />
              <div className="skeleton" style={{ width: "85%", height: 14 }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* Not found state */
  if (!report) {
    return (
      <div
        style={{
          maxWidth: 480,
          margin: "64px auto",
          padding: "0 16px",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 14,
            background: "#FDF3F2",
            border: "1px solid #F5C6C2",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <AlertCircle style={{ width: 26, height: 26, color: "#E03E2D" }} />
        </div>
        <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 22, color: "var(--ink)" }}>
          Report Not Found
        </h2>
        <p style={{ fontSize: 14, color: "var(--muted)" }}>
          This report doesn't exist or has been removed.
        </p>
        <Link href="/" className="btn btn-primary btn-sm" style={{ textDecoration: "none" }}>
          <ArrowLeft style={{ width: 14, height: 14 }} />
          Back to All Reports
        </Link>
      </div>
    );
  }

  const isLost     = report.type.toLowerCase() === "lost";
  const isResolved = report.status.toLowerCase() === "matched";
  const typeColor  = isLost ? "var(--lost)" : "var(--found)";

  // Check if there is a confirmed match
  const confirmedMatch = matches.find((m) => m.status === "confirmed");
  const isFoundAndMatched = isLost && (isResolved || Boolean(confirmedMatch));

  return (
    <div
      className="mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 animate-in space-y-6"
      style={{ maxWidth: 1000 }}
    >
      {/* ── Top navigation ──────────────────────────────── */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 13,
            fontWeight: 500,
            color: "var(--muted)",
            textDecoration: "none",
          }}
        >
          <ArrowLeft style={{ width: 14, height: 14 }} />
          All Reports
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => { fetchMatches(); fetchReport(); }}
            className="btn btn-secondary btn-sm"
            title="Recalculate matches"
          >
            <RefreshCw
              style={{
                width: 13,
                height: 13,
                color: loadingMatches ? "var(--brand)" : undefined,
                animation: loadingMatches ? "spin 1s linear infinite" : undefined,
              }}
            />
            Refresh Matches
          </button>
        </div>
      </div>

      {/* ── FEATURE: ITEM FOUND NOTIFICATION & MESSAGE BANNER ── */}
      {isFoundAndMatched && (
        <div
          className="animate-in card"
          style={{
            background: "linear-gradient(135deg, #EAF9F5 0%, #FAF9F7 100%)",
            border: "1.5px solid #1FA98A",
            padding: "20px 24px",
            boxShadow: "0 4px 18px rgba(31,169,138,0.14)",
          }}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  style={{
                    background: "var(--found)",
                    color: "#fff",
                    padding: "3px 8px",
                    borderRadius: 9999,
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                  }}
                >
                  🎉 Good News! Item Found
                </span>
                <span style={{ fontSize: 12, color: "var(--muted)" }}>Owner Notified</span>
              </div>
              <h2
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: 18,
                  color: "var(--ink)",
                  margin: "4px 0 2px",
                }}
              >
                Your lost {report.title} was found and verified!
              </h2>
              <p style={{ fontSize: 13, color: "var(--ink)", margin: 0, lineHeight: "20px" }}>
                A matching found report was confirmed. Message and contact details are linked below so you can recover your item.
              </p>
            </div>

            {/* Notification Dispatch Trigger */}
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => sendOwnerNotification(
                  confirmedMatch?.oppositeReport?.reporterName,
                  confirmedMatch?.oppositeReport?.reporterContact,
                  confirmedMatch?.oppositeReport?.location
                )}
                disabled={sendingNotif}
                className="btn btn-found btn-sm"
              >
                <Send style={{ width: 13, height: 13 }} />
                <span>{sendingNotif ? "Sending..." : "Resend Message to Owner"}</span>
              </button>
            </div>
          </div>

          {/* Delivery Receipt preview if dispatched */}
          {notifReceipt && (
            <div
              className="mt-4 p-3 rounded-lg flex items-start gap-2.5"
              style={{
                background: "rgba(31,169,138,0.12)",
                border: "1px solid rgba(31,169,138,0.3)",
                fontSize: 12,
              }}
            >
              <CheckCircle2 style={{ width: 16, height: 16, color: "var(--found)", flexShrink: 0, marginTop: 1 }} />
              <div>
                <span className="font-bold" style={{ color: "#0D7A62" }}>
                  Message Delivered via {notifReceipt.channel} to {report.reporterContact}:
                </span>
                <div style={{ color: "var(--ink)", marginTop: 2, fontStyle: "italic" }}>
                  "{notifReceipt.content}"
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Report Header Card ─────────────────────────────── */}
      <div className="card" style={{ overflow: "hidden" }}>
        <div style={{ height: 4, background: typeColor }} />

        <div className="p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Photo column */}
            <div className="lg:col-span-1">
              <div
                style={{
                  width: "100%",
                  aspectRatio: "4/3",
                  borderRadius: 10,
                  background: isLost ? "rgba(232,135,61,0.08)" : "rgba(31,169,138,0.08)",
                  border: "1px solid var(--border)",
                  overflow: "hidden",
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {report.photoUrl ? (
                  <img
                    src={report.photoUrl}
                    alt={report.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <div style={{ textAlign: "center", padding: 20 }}>
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 14,
                        background: isLost ? "rgba(232,135,61,0.18)" : "rgba(31,169,138,0.18)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto",
                      }}
                    >
                      <Tag style={{ width: 24, height: 24, color: typeColor }} />
                    </div>
                  </div>
                )}

                {/* Overlay badges */}
                <div style={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 6 }}>
                  <span className={`badge ${isLost ? "badge-lost" : "badge-found"}`}>
                    {isLost ? "LOST" : "FOUND"}
                  </span>
                  <span className="badge badge-status">
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: isResolved ? "#1FA98A" : "#8A8890",
                        display: "inline-block",
                        marginRight: 2,
                      }}
                    />
                    {isResolved ? "Resolved" : "Open"}
                  </span>
                </div>
              </div>
            </div>

            {/* Detail column */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2" style={{ fontSize: 12 }}>
                <span className="badge badge-brand">{report.category}</span>
                <span style={{ color: "var(--muted)" }}>·</span>
                <span style={{ color: "var(--muted)", fontFamily: "'JetBrains Mono', monospace" }}>
                  {formatRelativeTime(report.createdAt || report.eventTime)}
                </span>
              </div>

              <h1
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: "clamp(22px, 4vw, 28px)",
                  letterSpacing: "-0.03em",
                  color: "var(--ink)",
                  lineHeight: 1.2,
                  margin: 0,
                }}
              >
                {report.title}
              </h1>

              {/* Description */}
              <div
                style={{
                  background: "var(--canvas)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  padding: "12px 14px",
                }}
              >
                <div className="section-label" style={{ marginBottom: 4 }}>Description</div>
                <p style={{ fontSize: 14, color: "var(--ink)", lineHeight: "22px", margin: 0, whiteSpace: "pre-wrap" }}>
                  {report.description}
                </p>
              </div>

              {/* Location + Time grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    padding: "10px 12px",
                    background: "var(--canvas)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                  }}
                >
                  <MapPin style={{ width: 15, height: 15, color: isLost ? "var(--lost)" : "var(--found)", flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <div className="section-label" style={{ marginBottom: 2 }}>Location</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)" }}>{report.location}</div>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    padding: "10px 12px",
                    background: "var(--canvas)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                  }}
                >
                  <Calendar style={{ width: 15, height: 15, color: "var(--brand)", flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <div className="section-label" style={{ marginBottom: 2 }}>Date &amp; Time</div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "var(--ink)",
                        fontFamily: "'JetBrains Mono', monospace",
                      }}
                    >
                      {new Date(report.eventTime).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Reporter info */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  padding: "10px 14px",
                  background: "rgba(91,79,232,0.04)",
                  border: "1px solid rgba(91,79,232,0.12)",
                  borderRadius: 8,
                }}
              >
                <div className="flex items-center gap-2">
                  <User style={{ width: 14, height: 14, color: "var(--brand)" }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)" }}>
                    Reported by {report.reporterName}
                  </span>
                </div>
                <div
                  className="flex items-center gap-1.5"
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 12,
                    color: "var(--brand)",
                    background: "rgba(91,79,232,0.07)",
                    padding: "4px 10px",
                    borderRadius: 9999,
                    border: "1px solid rgba(91,79,232,0.15)",
                  }}
                >
                  <Mail style={{ width: 12, height: 12 }} />
                  {report.reporterContact}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Matches Section ───────────────────────────────── */}
      <section className="space-y-4">
        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <div>
            <h2
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 700,
                fontSize: 22,
                color: "var(--ink)",
                letterSpacing: "-0.02em",
                display: "flex",
                alignItems: "center",
                gap: 10,
                margin: 0,
              }}
            >
              Possible Matches
              <span
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 13,
                  fontWeight: 500,
                  padding: "2px 10px",
                  borderRadius: 9999,
                  background: "#F0EEE9",
                  border: "1px solid var(--border)",
                  color: "var(--muted)",
                }}
              >
                {matches.length}
              </span>
            </h2>
            <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>
              Ranked by matching descriptions, campus location, and when it was reported.
            </p>
          </div>
        </div>

        {/* Loading skeletons */}
        {loadingMatches && (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map((n) => <MatchSkeleton key={n} />)}
          </div>
        )}

        {/* Match cards */}
        {!loadingMatches && matches.length > 0 && (
          <div className="flex flex-col gap-4 stagger">
            {matches.map((match, i) => {
              const opp         = match.oppositeReport;
              const isConfirmed = match.status === "confirmed";
              const isRejected  = match.status === "rejected";
              const busy        = actionLoading === match.matchId;

              return (
                <div
                  key={match.id || match.matchId || i}
                  className={`match-card ${isConfirmed ? "confirmed" : ""} ${isRejected ? "rejected" : ""}`}
                  style={{ padding: "20px 24px" }}
                >
                  <div className="flex flex-col lg:flex-row items-start gap-5">
                    {/* Thumbnail */}
                    <div
                      style={{
                        width: 88,
                        height: 88,
                        borderRadius: 10,
                        background: opp?.type === "lost" ? "rgba(232,135,61,0.08)" : "rgba(31,169,138,0.08)",
                        border: "1px solid var(--border)",
                        overflow: "hidden",
                        flexShrink: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {opp?.photoUrl ? (
                        <img src={opp.photoUrl} alt={opp.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <Tag style={{ width: 22, height: 22, color: opp?.type === "lost" ? "var(--lost)" : "var(--found)" }} />
                      )}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`badge ${opp?.type === "lost" ? "badge-lost" : "badge-found"}`}>
                          {opp?.type === "lost" ? "LOST" : "FOUND"}
                        </span>
                        <span style={{ fontSize: 12, color: "var(--muted)" }}>
                          {opp?.category}
                        </span>
                        {isConfirmed && (
                          <span className="badge badge-status">
                            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#1FA98A", display: "inline-block", marginRight: 2 }} />
                            Confirmed Match
                          </span>
                        )}
                        {isRejected && <span className="badge badge-rejected">Not a Match</span>}
                      </div>

                      <h3
                        style={{
                          fontFamily: "'Space Grotesk', sans-serif",
                          fontWeight: 700,
                          fontSize: 16,
                          color: "var(--ink)",
                          margin: 0,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {opp?.title}
                      </h3>

                      <p
                        style={{
                          fontSize: 13,
                          color: "var(--muted)",
                          lineHeight: "20px",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical" as const,
                          overflow: "hidden",
                          margin: 0,
                        }}
                      >
                        {opp?.description}
                      </p>

                      <div className="flex flex-wrap gap-4" style={{ fontSize: 12, color: "var(--muted)" }}>
                        <span className="flex items-center gap-1">
                          <MapPin style={{ width: 12, height: 12, color: opp?.type === "lost" ? "var(--lost)" : "var(--found)" }} />
                          {opp?.location}
                        </span>
                        <span
                          className="flex items-center gap-1"
                          style={{ fontFamily: "'JetBrains Mono', monospace" }}
                        >
                          {opp?.eventTime ? formatRelativeTime(opp.eventTime) : ""}
                        </span>
                      </div>
                    </div>

                    {/* Confidence arc + actions */}
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 14,
                        minWidth: 120,
                        flexShrink: 0,
                        paddingTop: 4,
                      }}
                      className="w-full lg:w-auto"
                    >
                      <ConfidenceMeter score={match.confidenceScore} size="md" />

                      <div className="flex flex-col gap-2 w-full" style={{ minWidth: 140 }}>
                        {!isConfirmed ? (
                          <>
                            <button
                              onClick={() => handleConfirmMatch(match.matchId, opp)}
                              disabled={busy || isConfirmed}
                              className="btn btn-found btn-sm"
                              style={{ width: "100%", justifyContent: "center" }}
                            >
                              <CheckCircle2 style={{ width: 13, height: 13 }} />
                              Confirm &amp; Notify
                            </button>
                            {!isRejected && (
                              <button
                                onClick={() => handleRejectMatch(match.matchId)}
                                disabled={busy}
                                className="btn btn-danger btn-sm"
                                style={{ width: "100%", justifyContent: "center" }}
                              >
                                <XCircle style={{ width: 13, height: 13 }} />
                                Not a Match
                              </button>
                            )}
                          </>
                        ) : (
                          <div
                            style={{
                              padding: "8px 12px",
                              borderRadius: 8,
                              background: "var(--found-bg)",
                              border: "1px solid var(--found-border)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 6,
                              fontSize: 12,
                              fontWeight: 700,
                              color: "var(--found-text, #0D7A62)",
                            }}
                          >
                            <CheckCircle2 style={{ width: 14, height: 14, color: "var(--found)" }} />
                            Matched &amp; Notified
                          </div>
                        )}

                        <Link
                          href={`/report/${opp?.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 4,
                            fontSize: 11,
                            color: "var(--muted)",
                            textDecoration: "none",
                            fontWeight: 500,
                          }}
                        >
                          View full report
                          <ExternalLink style={{ width: 10, height: 10 }} />
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Match Reason Explanation */}
                  <div
                    style={{
                      marginTop: 14,
                      paddingTop: 14,
                      borderTop: "1px solid var(--border)",
                    }}
                  >
                    <div style={{ fontSize: 13, color: "var(--ink)", lineHeight: "20px" }}>
                      <strong style={{ color: "var(--muted)", fontWeight: 600, fontSize: 11, textTransform: "uppercase" as const, letterSpacing: "0.06em", marginRight: 6 }}>
                        Why this match:
                      </strong>
                      {match.explanation}
                    </div>

                    {match.details?.sharedKeywords && match.details.sharedKeywords.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        <span style={{ fontSize: 11, color: "var(--muted)", fontWeight: 600 }}>Shared terms:</span>
                        {match.details.sharedKeywords.map((word) => (
                          <span
                            key={word}
                            style={{
                              fontFamily: "'JetBrains Mono', monospace",
                              fontSize: 11,
                              padding: "2px 8px",
                              borderRadius: 9999,
                              background: "rgba(91,79,232,0.07)",
                              border: "1px solid rgba(91,79,232,0.15)",
                              color: "var(--brand)",
                            }}
                          >
                            {word}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Contact & notification banner for confirmed match */}
                    {isConfirmed && opp && (
                      <div
                        className="flex flex-wrap items-center justify-between gap-3 mt-3 p-3.5 rounded-lg"
                        style={{
                          background: "var(--found-bg)",
                          border: "1px solid var(--found-border)",
                          fontSize: 13,
                        }}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                          <span className="flex items-center gap-1.5" style={{ fontWeight: 700, color: "var(--found-text, #0D7A62)" }}>
                            <User style={{ width: 14, height: 14 }} />
                            Contact Finder: {opp.reporterName}
                          </span>
                          <span
                            className="flex items-center gap-1.5 font-mono"
                            style={{
                              fontSize: 12,
                              color: "var(--found-text, #0D7A62)",
                            }}
                          >
                            <Mail style={{ width: 12, height: 12 }} />
                            {opp.reporterContact}
                          </span>
                        </div>

                        {opp.reporterContact && (
                          <a
                            href={opp.reporterContact.includes("@") ? `mailto:${opp.reporterContact}` : `tel:${opp.reporterContact}`}
                            className="btn btn-sm btn-found"
                            style={{ textDecoration: "none", fontSize: 12, padding: "4px 10px" }}
                          >
                            Reach Out Directly
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty state */}
        {!loadingMatches && matches.length === 0 && (
          <div
            style={{
              padding: "48px 24px",
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: 12,
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 13,
                background: "rgba(91,79,232,0.06)",
                border: "1px solid rgba(91,79,232,0.14)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <RefreshCw style={{ width: 22, height: 22, color: "var(--brand)" }} />
            </div>
            <h3
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 700,
                fontSize: 17,
                color: "var(--ink)",
                margin: 0,
              }}
            >
              No matches found yet
            </h3>
            <p style={{ fontSize: 14, color: "var(--muted)", maxWidth: 360, lineHeight: "22px" }}>
              There are currently no {isLost ? "found" : "lost"} reports matching this item.
              Matches update whenever new reports are submitted.
            </p>
          </div>
        )}
      </section>

      {/* Toast */}
      {notification && (
        <Toast
          type={notification.type}
          message={notification.message}
          onDismiss={() => setNotification(null)}
        />
      )}
    </div>
  );
}
