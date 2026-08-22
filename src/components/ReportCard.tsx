import React from "react";
import Link from "next/link";
import {
  MapPin,
  Clock,
  Laptop,
  Briefcase,
  Key,
  Glasses,
  FileText,
  Package,
  ArrowRight,
} from "lucide-react";

export interface ReportItem {
  id: string;
  type: string;
  title: string;
  description: string;
  category: string;
  location: string;
  eventTime: string | Date;
  photoUrl?: string | null;
  reporterName?: string;
  reporterContact?: string;
  status: string;
  createdAt?: string | Date;
}

interface ReportCardProps {
  report: ReportItem;
}

function getCategoryIcon(category: string) {
  const cat = category.toLowerCase();
  if (cat.includes("electronic") || cat.includes("laptop") || cat.includes("phone")) return Laptop;
  if (cat.includes("bag") || cat.includes("backpack")) return Briefcase;
  if (cat.includes("key")) return Key;
  if (cat.includes("access") || cat.includes("glass")) return Glasses;
  if (cat.includes("doc") || cat.includes("card") || cat.includes("id")) return FileText;
  return Package;
}

export function formatRelativeTime(dateInput: string | Date): string {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "Recently";
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  if (diffHours < 1) {
    const mins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
    return `${mins}m ago`;
  }
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 14) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function ReportCard({ report }: ReportCardProps) {
  const isLost    = report.type.toLowerCase() === "lost";
  const isMatched = report.status.toLowerCase() === "matched";
  const CategoryIcon = getCategoryIcon(report.category);

  // Soft tinted background for placeholder when no photo is uploaded
  const placeholderBg = isLost ? "var(--lost-bg)" : "var(--found-bg)";
  const typeColor     = isLost ? "var(--lost)" : "var(--found)";

  return (
    <Link
      href={`/report/${report.id}`}
      className="card card-interactive group flex flex-col overflow-hidden animate-in transition-all duration-200 hover:-translate-y-1"
      style={{ textDecoration: "none" }}
    >
      {/* Top accent line */}
      <div style={{ height: 3.5, background: typeColor, flexShrink: 0 }} />

      {/* Thumbnail / Icon area */}
      <div
        className="relative w-full overflow-hidden flex items-center justify-center"
        style={{
          height: 108,
          background: report.photoUrl ? "var(--surface-hover)" : placeholderBg,
        }}
      >
        {report.photoUrl ? (
          <img
            src={report.photoUrl}
            alt={report.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
            style={{
              background: isLost ? "rgba(232,135,61,0.22)" : "rgba(31,169,138,0.22)",
              color: typeColor,
            }}
          >
            <CategoryIcon style={{ width: 22, height: 22 }} />
          </div>
        )}

        {/* Badges: Solid type pill + Neutral status pill with colored dot */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 pointer-events-none">
          <span className={`badge ${isLost ? "badge-lost" : "badge-found"}`}>
            {isLost ? "LOST" : "FOUND"}
          </span>

          <span className="badge badge-status">
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: isMatched ? "var(--found)" : "var(--muted)",
                display: "inline-block",
                marginRight: 2,
              }}
            />
            {isMatched ? "Resolved" : "Open"}
          </span>
        </div>

        {/* Timestamp */}
        <div
          className="absolute bottom-2 right-2.5 flex items-center gap-1 px-2 py-0.5 rounded"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          }}
        >
          <Clock style={{ width: 10, height: 10, color: "var(--muted)" }} />
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "var(--muted)", fontWeight: 500 }}>
            {formatRelativeTime(report.eventTime)}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        {/* Category tag */}
        <div className="flex items-center gap-1.5">
          <CategoryIcon style={{ width: 13, height: 13, color: "var(--muted)", flexShrink: 0 }} />
          <span className="section-label" style={{ fontSize: 11 }}>{report.category}</span>
        </div>

        {/* Title */}
        <h3
          className="font-display line-clamp-1 transition-colors duration-150 group-hover:text-brand"
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700,
            fontSize: 16,
            color: "var(--ink)",
            letterSpacing: "-0.02em",
            lineHeight: "22px",
            margin: 0,
          }}
          title={report.title}
        >
          {report.title}
        </h3>

        {/* Description */}
        <p
          className="line-clamp-2"
          style={{
            fontSize: 13,
            color: "var(--muted)",
            lineHeight: "20px",
            margin: 0,
            flex: 1,
          }}
          title={report.description}
        >
          {report.description}
        </p>

        {/* Footer row */}
        <div
          className="flex items-center justify-between pt-3"
          style={{ borderTop: "1px solid var(--border)", marginTop: 2 }}
        >
          <div
            className="flex items-center gap-1.5 truncate"
            style={{ fontSize: 12, color: "var(--muted)", maxWidth: "75%" }}
          >
            <MapPin style={{ width: 12, height: 12, flexShrink: 0, color: typeColor }} />
            <span className="truncate">{report.location}</span>
          </div>

          <span
            className="flex items-center gap-0.5 shrink-0 font-semibold group-hover:gap-1.5 transition-all duration-150"
            style={{ fontSize: 12, color: "var(--brand)" }}
          >
            Matches
            <ArrowRight style={{ width: 12, height: 12 }} />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function ReportCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div style={{ height: 3.5, background: "var(--border)" }} />
      <div style={{ height: 108, background: "var(--surface-hover)" }}>
        <div className="skeleton w-full h-full" />
      </div>
      <div className="p-4 flex flex-col gap-2.5">
        <div className="skeleton" style={{ width: 70, height: 11 }} />
        <div className="skeleton" style={{ width: "85%", height: 18 }} />
        <div className="skeleton" style={{ width: "100%", height: 13 }} />
        <div className="skeleton" style={{ width: "70%", height: 13 }} />
        <div style={{ borderTop: "1px solid var(--border)", paddingTop: 10, marginTop: 4, display: "flex", justifyContent: "space-between" }}>
          <div className="skeleton" style={{ width: 110, height: 12 }} />
          <div className="skeleton" style={{ width: 45, height: 12 }} />
        </div>
      </div>
    </div>
  );
}
