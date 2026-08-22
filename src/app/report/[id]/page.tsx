"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  User,
  Mail,
  Tag,
  CheckCircle2,
  XCircle,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  RefreshCw,
  Share2,
} from "lucide-react";
import { ConfidenceMeter } from "@/components/ConfidenceMeter";
import { ReportItem, formatRelativeTime } from "@/components/ReportCard";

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

export default function ReportDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [report, setReport] = useState<ReportItem | null>(null);
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loadingReport, setLoadingReport] = useState(true);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Fetch Report Data
  const fetchReport = useCallback(async () => {
    if (!id) return;
    try {
      setLoadingReport(true);
      const res = await fetch(`/api/reports/${id}`);
      const data = await res.json();
      if (data.success && data.report) {
        setReport(data.report);
      } else {
        setReport(null);
      }
    } catch (err) {
      console.error("Failed to load report:", err);
    } finally {
      setLoadingReport(false);
    }
  }, [id]);

  // Fetch Matches Data
  const fetchMatches = useCallback(async () => {
    if (!id) return;
    try {
      setLoadingMatches(true);
      const res = await fetch(`/api/reports/${id}/matches`);
      const data = await res.json();
      if (data.success && Array.isArray(data.matches)) {
        setMatches(data.matches);
      }
    } catch (err) {
      console.error("Failed to load matches:", err);
    } finally {
      setLoadingMatches(false);
    }
  }, [id]);

  useEffect(() => {
    fetchReport();
    fetchMatches();
  }, [fetchReport, fetchMatches]);

  // Confirm Match Action
  const handleConfirmMatch = async (matchId: string) => {
    setActionLoadingId(matchId);
    setNotification(null);
    try {
      const res = await fetch(`/api/matches/${matchId}/confirm`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNotification({
          type: "success",
          message: "Match confirmed! Both reports marked as resolved.",
        });
        // Refresh local state
        setReport((prev) => (prev ? { ...prev, status: "matched" } : prev));
        setMatches((prev) =>
          prev.map((m) => (m.matchId === matchId ? { ...m, status: "confirmed" } : m))
        );
      } else {
        throw new Error(data.error || "Failed to confirm match");
      }
    } catch (err: any) {
      setNotification({
        type: "error",
        message: err.message || "Failed to confirm match",
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  // Reject Match Action
  const handleRejectMatch = async (matchId: string) => {
    setActionLoadingId(matchId);
    setNotification(null);
    try {
      const res = await fetch(`/api/matches/${matchId}/reject`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNotification({
          type: "success",
          message: "Match marked as rejected.",
        });
        setMatches((prev) =>
          prev.map((m) => (m.matchId === matchId ? { ...m, status: "rejected" } : m))
        );
      } else {
        throw new Error(data.error || "Failed to reject match");
      }
    } catch (err: any) {
      setNotification({
        type: "error",
        message: err.message || "Failed to reject match",
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loadingReport) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        <p className="text-sm text-slate-400 font-medium">Loading report details...</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-400 mx-auto flex items-center justify-center">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white">Report Not Found</h2>
        <p className="text-sm text-slate-400">
          The requested campus report does not exist or has been removed.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Reports
        </Link>
      </div>
    );
  }

  const isLost = report.type.toLowerCase() === "lost";
  const isResolved = report.status.toLowerCase() === "matched";

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8">
      {/* Top Breadcrumb / Action Bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Reports</span>
        </Link>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              fetchMatches();
              fetchReport();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors"
            title="Recalculate Matches"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingMatches ? "animate-spin text-indigo-400" : ""}`} />
            <span>Refresh Matches</span>
          </button>
        </div>
      </div>

      {/* Global Notification Banner */}
      {notification && (
        <div
          className={`p-4 rounded-2xl text-xs flex items-center justify-between border ${
            notification.type === "success"
              ? "bg-emerald-950/80 border-emerald-500/40 text-emerald-200"
              : "bg-rose-950/80 border-rose-500/40 text-rose-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400" />
            )}
            <span>{notification.message}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="text-slate-400 hover:text-white text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Primary Report Detail Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
        {/* Accent strip */}
        <div
          className={`absolute top-0 left-0 right-0 h-1.5 ${
            isLost
              ? "bg-gradient-to-r from-rose-500 to-amber-500"
              : "bg-gradient-to-r from-emerald-400 to-teal-500"
          }`}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Column: Image or Placeholder */}
          <div className="lg:col-span-1">
            <div className="w-full h-64 sm:h-72 rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden relative flex items-center justify-center">
              {report.photoUrl ? (
                <img
                  src={report.photoUrl}
                  alt={report.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center p-6 space-y-2">
                  <div
                    className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
                      isLost
                        ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    }`}
                  >
                    <Tag className="w-8 h-8" />
                  </div>
                  <p className="text-xs text-slate-400 font-medium">No photo provided</p>
                </div>
              )}

              {/* Badges Overlay */}
              <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg ${
                    isLost ? "bg-rose-500 text-white" : "bg-emerald-600 text-white"
                  }`}
                >
                  {isLost ? "LOST ITEM" : "FOUND ITEM"}
                </span>

                {isResolved ? (
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 backdrop-blur-md flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Matched & Resolved
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-950/80 text-amber-300 border border-amber-500/40 backdrop-blur-md">
                    Open Case
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Title, Metadata, Description, Reporter Info */}
          <div className="lg:col-span-2 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-indigo-400 font-semibold mb-1.5">
                <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20">
                  {report.category}
                </span>
                <span>•</span>
                <span className="text-slate-400">Reported {formatRelativeTime(report.createdAt || report.eventTime)}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                {report.title}
              </h1>
            </div>

            {/* Description */}
            <div className="bg-slate-900/70 rounded-2xl p-4 border border-slate-800">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Item Description
              </span>
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
                {report.description}
              </p>
            </div>

            {/* Location & Time Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <MapPin className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                <div>
                  <span className="text-[11px] text-slate-400 block font-medium">Campus Location</span>
                  <span className="text-xs font-semibold text-slate-200">{report.location}</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <Calendar className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                <div>
                  <span className="text-[11px] text-slate-400 block font-medium">Event Date & Time</span>
                  <span className="text-xs font-semibold text-slate-200">
                    {new Date(report.eventTime).toLocaleString("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
              </div>
            </div>

            {/* Reporter Contact Box */}
            <div className="p-4 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider block mb-0.5">
                  Reported By
                </span>
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <User className="w-4 h-4 text-indigo-400" />
                  <span>{report.reporterName}</span>
                </div>
              </div>

              <div className="sm:text-right">
                <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider block mb-0.5">
                  Contact Channel
                </span>
                <div className="flex items-center gap-1.5 text-xs text-indigo-200 font-mono bg-indigo-900/40 px-3 py-1 rounded-lg border border-indigo-500/30">
                  <Mail className="w-3.5 h-3.5 text-indigo-300" />
                  <span>{report.reporterContact}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI MATCH MATRIX / POSSIBLE MATCHES SECTION */}
      <section className="space-y-6 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Smart TypeScript Matching Engine</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
              <span>Possible {isLost ? "Found Item Matches" : "Lost Item Inquiries"}</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-600 text-white font-mono">
                Top {matches.length}
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Ranked by cross-referencing keywords (Jaccard similarity), location proximity, categories, and event time gaps.
            </p>
          </div>
        </div>

        {/* Matches List */}
        {loadingMatches ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-44 rounded-2xl bg-slate-900/60 border border-slate-800 animate-pulse p-6"
              />
            ))}
          </div>
        ) : matches.length > 0 ? (
          <div className="space-y-5">
            {matches.map((match, index) => {
              const opp = match.oppositeReport;
              const isConfirmed = match.status === "confirmed";
              const isRejected = match.status === "rejected";

              return (
                <div
                  key={match.id || match.matchId || index}
                  className={`rounded-2xl p-5 sm:p-6 transition-all duration-300 border ${
                    isConfirmed
                      ? "bg-emerald-950/20 border-emerald-500/40 ring-1 ring-emerald-500/30"
                      : isRejected
                      ? "bg-slate-950/40 border-slate-800 opacity-60"
                      : "glass-panel hover:border-indigo-500/40"
                  }`}
                >
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                    {/* Left: Opposite Item Snapshot */}
                    <div className="flex items-start gap-4 flex-1">
                      {/* Photo Thumbnail */}
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
                        {opp?.photoUrl ? (
                          <img
                            src={opp.photoUrl}
                            alt={opp.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-center p-2">
                            <Tag className="w-6 h-6 text-slate-500 mx-auto" />
                            <span className="text-[9px] text-slate-500 block mt-1">No photo</span>
                          </div>
                        )}
                      </div>

                      {/* Info & Metadata */}
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              opp?.type === "lost"
                                ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                                : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            }`}
                          >
                            {opp?.type === "lost" ? "LOST REPORT" : "FOUND REPORT"}
                          </span>

                          <span className="text-xs text-slate-400">
                            Category: <strong className="text-slate-200">{opp?.category}</strong>
                          </span>

                          {isConfirmed && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              Confirmed Match
                            </span>
                          )}

                          {isRejected && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400">
                              Dismissed
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-white truncate">
                          {opp?.title}
                        </h3>

                        <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                          {opp?.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-rose-400" />
                            {opp?.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-indigo-400" />
                            {opp?.eventTime ? formatRelativeTime(opp.eventTime) : ""}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Match Confidence & Action Bar */}
                    <div className="w-full lg:w-72 shrink-0 flex flex-col justify-between space-y-4 pt-4 lg:pt-0 lg:border-l lg:border-slate-800 lg:pl-6">
                      {/* Confidence Meter */}
                      <ConfidenceMeter score={match.confidenceScore} />

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2">
                        {!isConfirmed ? (
                          <>
                            <button
                              onClick={() => handleConfirmMatch(match.matchId)}
                              disabled={actionLoadingId === match.matchId || isConfirmed}
                              className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 active:scale-95 disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Confirm Match</span>
                            </button>

                            {!isRejected && (
                              <button
                                onClick={() => handleRejectMatch(match.matchId)}
                                disabled={actionLoadingId === match.matchId}
                                className="py-2 px-3 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors flex items-center justify-center gap-1 active:scale-95 disabled:opacity-50"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Not a Match</span>
                              </button>
                            )}
                          </>
                        ) : (
                          <div className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 text-center flex items-center justify-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            <span>Matched & Linked</span>
                          </div>
                        )}
                      </div>

                      {/* Link to opposite report */}
                      <Link
                        href={`/report/${opp?.id}`}
                        target="_blank"
                        className="text-[11px] text-center text-indigo-400 hover:text-indigo-300 flex items-center justify-center gap-1"
                      >
                        <span>Inspect opposite report</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>

                  {/* Explanation Callout Banner */}
                  <div className="mt-4 pt-3.5 border-t border-slate-800/80 bg-slate-900/50 rounded-xl p-3 text-xs flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                    <div className="space-y-1 text-slate-300">
                      <span className="font-semibold text-white mr-1">Match Reason:</span>
                      <span>{match.explanation}</span>

                      {/* Shared Keywords Pills */}
                      {match.details?.sharedKeywords && match.details.sharedKeywords.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                          <span className="text-[10px] text-slate-400 font-medium">Overlapping Terms:</span>
                          {match.details.sharedKeywords.map((word) => (
                            <span
                              key={word}
                              className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono"
                            >
                              {word}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Reporter Contact for confirmed match */}
                  {isConfirmed && opp && (
                    <div className="mt-3 p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-emerald-200">
                        <User className="w-4 h-4 text-emerald-400" />
                        <span>Reporter: <strong>{opp.reporterName}</strong></span>
                      </div>
                      <div className="flex items-center gap-2 text-emerald-200 font-mono">
                        <Mail className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Contact: <strong>{opp.reporterContact}</strong></span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty matches state */
          <div className="rounded-2xl glass-panel p-8 text-center border border-slate-800 space-y-3 max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 mx-auto flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">No suggested matches yet</h3>
            <p className="text-xs text-slate-400">
              There are currently no opposite reports matching this item's keywords and location. When a matching report is submitted, it will appear here automatically.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
