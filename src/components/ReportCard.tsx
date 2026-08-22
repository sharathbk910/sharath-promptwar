import React from "react";
import Link from "next/link";
import {
  MapPin,
  Calendar,
  Clock,
  Tag,
  CheckCircle2,
  AlertCircle,
  Laptop,
  Briefcase,
  Key,
  Glasses,
  FileText,
  Package,
  ArrowUpRight,
} from "lucide-react";

export interface ReportItem {
  id: string;
  type: string; // "lost" | "found"
  title: string;
  description: string;
  category: string;
  location: string;
  eventTime: string | Date;
  photoUrl?: string | null;
  reporterName?: string;
  reporterContact?: string;
  status: string; // "open" | "matched"
  createdAt?: string | Date;
}

interface ReportCardProps {
  report: ReportItem;
}

function getCategoryIcon(category: string) {
  const cat = category.toLowerCase();
  if (cat.includes("electronic") || cat.includes("laptop") || cat.includes("phone")) {
    return Laptop;
  }
  if (cat.includes("bag") || cat.includes("backpack")) {
    return Briefcase;
  }
  if (cat.includes("key")) {
    return Key;
  }
  if (cat.includes("access") || cat.includes("glass")) {
    return Glasses;
  }
  if (cat.includes("doc") || cat.includes("card") || cat.includes("id")) {
    return FileText;
  }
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
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }
  if (diffDays === 1) {
    return "Yesterday";
  }
  if (diffDays < 14) {
    return `${diffDays}d ago`;
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function ReportCard({ report }: ReportCardProps) {
  const isLost = report.type.toLowerCase() === "lost";
  const isMatched = report.status.toLowerCase() === "matched";
  const CategoryIcon = getCategoryIcon(report.category);

  return (
    <Link
      href={`/report/${report.id}`}
      className="group flex flex-col rounded-2xl glass-card overflow-hidden hover:border-slate-600 transition-all duration-300 relative"
    >
      {/* Top Media / Thumbnail Banner */}
      <div className="relative w-full h-44 bg-slate-900 overflow-hidden flex items-center justify-center border-b border-slate-800/80">
        {report.photoUrl ? (
          <img
            src={report.photoUrl}
            alt={report.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-850 to-slate-950 p-6 text-center">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-2 shadow-lg transition-transform group-hover:scale-110 ${
                isLost
                  ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                  : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
              }`}
            >
              <CategoryIcon className="w-7 h-7" />
            </div>
            <span className="text-xs text-slate-500 font-medium">No photo uploaded</span>
          </div>
        )}

        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          {/* Lost vs Found Badge */}
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold shadow-md uppercase tracking-wider backdrop-blur-md ${
              isLost
                ? "bg-rose-500/90 text-white shadow-rose-500/20"
                : "bg-emerald-500/90 text-white shadow-emerald-500/20"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            {isLost ? "LOST" : "FOUND"}
          </span>

          {/* Status Badge */}
          {isMatched ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 backdrop-blur-md">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              Resolved
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-950/70 text-amber-300 border border-amber-500/30 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              Open
            </span>
          )}
        </div>

        {/* Time Stamp Badge */}
        <div className="absolute bottom-2.5 right-3 px-2 py-1 rounded-md text-[11px] font-medium bg-slate-950/80 text-slate-300 border border-slate-700/50 backdrop-blur-md flex items-center gap-1">
          <Clock className="w-3 h-3 text-indigo-400" />
          {formatRelativeTime(report.eventTime)}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Category Chip */}
          <div className="flex items-center gap-1.5 text-xs text-indigo-400 font-semibold mb-2">
            <CategoryIcon className="w-3.5 h-3.5" />
            <span>{report.category}</span>
          </div>

          {/* Title */}
          <h3 className="text-base font-bold text-slate-100 group-hover:text-indigo-300 transition-colors line-clamp-1 mb-1.5">
            {report.title}
          </h3>

          {/* Description Snippet */}
          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
            {report.description}
          </p>
        </div>

        {/* Location & Action Footer */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1 text-slate-400 truncate">
            <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span className="truncate">{report.location}</span>
          </div>

          <span className="shrink-0 flex items-center gap-1 font-semibold text-indigo-400 group-hover:text-indigo-300 group-hover:translate-x-0.5 transition-all">
            Matches
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
