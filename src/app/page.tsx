"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Plus,
  PackageSearch,
  Calendar,
  Sparkles,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { ReportCard, ReportCardSkeleton, ReportItem } from "@/components/ReportCard";

const CATEGORIES = [
  "All Categories",
  "Bags",
  "Electronics",
  "Personal Items",
  "Keys",
  "Clothing",
  "Accessories",
  "Documents & Cards",
  "Books & Study",
  "Other",
];

export default function HomePage() {
  const [reports, setReports]               = useState<ReportItem[]>([]);
  const [loading, setLoading]               = useState(true);
  const [fetchError, setFetchError]         = useState<string | null>(null);
  const [searchQuery, setSearchQuery]       = useState("");
  const [selectedType, setSelectedType]     = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("All Categories");
  const [dateFrom, setDateFrom]             = useState<string>("");
  const [dateTo, setDateTo]                 = useState<string>("");
  const [showDateFilters, setShowDateFilters] = useState(false);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const params = new URLSearchParams();
      if (selectedType !== "all") params.set("type", selectedType);
      if (selectedCategory !== "All Categories") params.set("category", selectedCategory);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);

      const res  = await fetch(`/api/reports?${params.toString()}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.reports)) {
        setReports(data.reports);
      } else {
        throw new Error(data.error || "Could not load reports.");
      }
    } catch (err: any) {
      setFetchError(err.message || "Something went wrong loading reports. Try refreshing the page.");
    } finally {
      setLoading(false);
    }
  }, [selectedType, selectedCategory, searchQuery, dateFrom, dateTo]);

  useEffect(() => {
    const t = setTimeout(fetchReports, 220);
    return () => clearTimeout(t);
  }, [fetchReports]);

  const totalReports  = reports.length;
  const lostCount     = reports.filter((r) => r.type === "lost").length;
  const foundCount    = reports.filter((r) => r.type === "found").length;
  const matchedCount  = reports.filter((r) => r.status === "matched").length;

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedType("all");
    setSelectedCategory("All Categories");
    setDateFrom("");
    setDateTo("");
    setShowDateFilters(false);
  };

  const hasActiveFilters =
    selectedType !== "all" ||
    selectedCategory !== "All Categories" ||
    Boolean(searchQuery.trim()) ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  return (
    <div
      className="mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 relative"
      style={{ maxWidth: 1200 }}
    >
      {/* ── Ambient Background Glow (Subtle & Beautiful in Light/Dark) ── */}
      <div
        className="pointer-events-none absolute top-4 left-1/4 -translate-x-1/2 w-96 h-96 rounded-full blur-3xl"
        style={{
          background: "radial-gradient(circle, var(--brand-glow) 0%, transparent 70%)",
          opacity: 0.6,
          zIndex: 0,
        }}
      />
      <div
        className="pointer-events-none absolute top-36 right-10 w-80 h-80 rounded-full blur-3xl"
        style={{
          background: "radial-gradient(circle, rgba(31, 169, 138, 0.12) 0%, transparent 70%)",
          opacity: 0.5,
          zIndex: 0,
        }}
      />

      {/* ── Header Section ──────────────────────────────────────── */}
      <div className="animate-in relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-[var(--brand-glow)] text-[var(--brand)] border border-[var(--brand)]/20 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Automated Campus Cross-Matching</span>
        </div>

        <h1
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700,
            fontSize: "clamp(28px, 5vw, 42px)",
            color: "var(--ink)",
            letterSpacing: "-0.03em",
            lineHeight: 1.15,
            marginBottom: 10,
          }}
        >
          Campus Lost &amp; Found
        </h1>
        <p style={{ fontSize: 16, color: "var(--muted)", maxWidth: 580, lineHeight: "26px" }}>
          Report a missing item or something you found — our system instantly cross-references keywords, locations, and time to reconnect items with their rightful owners.
        </p>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap gap-3.5 mt-6">
          <Link
            href="/report/new?type=lost"
            className="btn btn-lost"
            style={{ textDecoration: "none" }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.7)",
              }}
            />
            I Lost Something
          </Link>
          <Link
            href="/report/new?type=found"
            className="btn btn-found"
            style={{ textDecoration: "none" }}
          >
            <Plus style={{ width: 15, height: 15 }} />
            I Found Something
          </Link>
        </div>
      </div>

      {/* ── Live Stat Ribbon ─────────────────────────────────── */}
      <div
        className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 animate-in relative z-10"
        style={{ animationDelay: "40ms" }}
      >
        {/* Total Reports */}
        <div
          className="stat-card"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
          }}
        >
          <div
            style={{
              fontSize: 11,
              color: "var(--muted)",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: 4,
            }}
          >
            Total Reports
          </div>
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 700,
              fontSize: 30,
              color: "var(--ink)",
              lineHeight: 1,
            }}
          >
            {totalReports}
          </div>
        </div>

        {/* Lost Items */}
        <div
          className="stat-card"
          style={{
            background: "var(--lost-bg)",
            border: "1px solid var(--lost-border)",
          }}
        >
          <div
            style={{
              fontSize: 11,
              color: "var(--lost)",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: 4,
            }}
          >
            Lost Items
          </div>
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 700,
              fontSize: 30,
              color: "var(--lost)",
              lineHeight: 1,
            }}
          >
            {lostCount}
          </div>
        </div>

        {/* Found Items */}
        <div
          className="stat-card"
          style={{
            background: "var(--found-bg)",
            border: "1px solid var(--found-border)",
          }}
        >
          <div
            style={{
              fontSize: 11,
              color: "var(--found)",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: 4,
            }}
          >
            Found Items
          </div>
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 700,
              fontSize: 30,
              color: "var(--found)",
              lineHeight: 1,
            }}
          >
            {foundCount}
          </div>
        </div>

        {/* Resolved Matches */}
        <div
          className="stat-card"
          style={{
            background: "var(--brand-glow)",
            border: "1px solid var(--brand)",
          }}
        >
          <div
            style={{
              fontSize: 11,
              color: "var(--brand)",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: 4,
            }}
          >
            Resolved Matches
          </div>
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 700,
              fontSize: 30,
              color: "var(--brand)",
              lineHeight: 1,
            }}
          >
            {matchedCount}
          </div>
        </div>
      </div>

      {/* ── Search & Filter Bar ───────────────────────────────── */}
      <div
        className="animate-in space-y-3.5 relative z-10 card"
        style={{
          padding: "16px 18px",
          animationDelay: "80ms",
        }}
      >
        {/* Row 1: Full-width search input */}
        <div className="relative w-full">
          <Search
            style={{
              position: "absolute",
              left: 14,
              top: "50%",
              transform: "translateY(-50%)",
              width: 16,
              height: 16,
              color: "var(--muted)",
              pointerEvents: "none",
            }}
          />
          <input
            type="text"
            placeholder="Search by keywords (e.g. 'AirPods', 'blue hydro flask', 'Keys') or location…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input input-icon-left"
            aria-label="Search campus reports"
          />
        </div>

        {/* Row 2: Filter Controls with horizontal scroll on mobile */}
        <div className="flex items-center gap-3 overflow-x-auto pb-1 sm:pb-0 scrollbar-none flex-nowrap sm:flex-wrap">
          {/* Segmented Pill Group: All / Lost / Found */}
          <div className="segment-pill-group shrink-0" role="group" aria-label="Filter report type">
            {(["all", "lost", "found"] as const).map((t) => {
              const label = t === "all" ? "All Items" : t === "lost" ? "Lost" : "Found";
              const isActive = selectedType === t;
              return (
                <button
                  key={t}
                  className={`segment-pill ${isActive ? "active" : ""}`}
                  onClick={() => setSelectedType(t)}
                  type="button"
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Category Dropdown */}
          <div className="shrink-0">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="input"
              style={{
                width: "auto",
                minWidth: 160,
                cursor: "pointer",
                paddingRight: 32,
              }}
              aria-label="Filter by category"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} style={{ background: "var(--surface)", color: "var(--ink)" }}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Dates Button */}
          <button
            type="button"
            className={`btn btn-sm shrink-0 ${showDateFilters || dateFrom || dateTo ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setShowDateFilters((v) => !v)}
            aria-label="Filter by date range"
            aria-expanded={showDateFilters}
          >
            <Calendar style={{ width: 14, height: 14 }} />
            <span>Dates</span>
          </button>

          {/* Reset Filters */}
          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-sm btn-ghost shrink-0"
              onClick={resetFilters}
              title="Reset all filters"
              aria-label="Reset all filters"
            >
              <RotateCcw style={{ width: 14, height: 14 }} />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Date Filter Drawer */}
        {showDateFilters && (
          <div
            className="flex flex-wrap items-center gap-3 pt-3 mt-1"
            style={{ borderTop: "1px solid var(--border)" }}
          >
            <span style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600 }}>Filter by event date:</span>
            <div className="flex items-center gap-2">
              <label htmlFor="dateFrom" className="label" style={{ marginBottom: 0, textTransform: "none", letterSpacing: 0, fontSize: 12 }}>From</label>
              <input
                id="dateFrom"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="input"
                style={{ width: "auto", fontSize: 13, minHeight: 36, padding: "4px 10px" }}
              />
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="dateTo" className="label" style={{ marginBottom: 0, textTransform: "none", letterSpacing: 0, fontSize: 12 }}>To</label>
              <input
                id="dateTo"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="input"
                style={{ width: "auto", fontSize: 13, minHeight: 36, padding: "4px 10px" }}
              />
            </div>
            {(dateFrom || dateTo) && (
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => { setDateFrom(""); setDateTo(""); }}
              >
                Clear dates
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Results Section ───────────────────────────────────── */}
      <section className="relative z-10">
        <div
          className="flex items-center justify-between mb-4"
          style={{ animationDelay: "100ms" }}
        >
          <div className="flex items-center gap-2">
            <h2
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 600,
                fontSize: 17,
                color: "var(--ink)",
                letterSpacing: "-0.01em",
              }}
            >
              Campus Reports
            </h2>
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                fontWeight: 600,
                color: "var(--muted)",
                background: "var(--surface-hover)",
                border: "1px solid var(--border)",
                borderRadius: 9999,
                padding: "2px 10px",
              }}
            >
              {reports.length}
            </span>
          </div>
          <span style={{ fontSize: 12, color: "var(--muted)" }}>
            Click any report to view potential matches
          </span>
        </div>

        {/* Error */}
        {fetchError && !loading && (
          <div
            className="flex flex-col items-center gap-3 py-16 text-center"
            style={{ color: "var(--muted)" }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: "var(--lost-bg)",
                border: "1px solid var(--lost-border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
              }}
            >
              ⚠
            </div>
            <div>
              <p style={{ fontWeight: 600, color: "var(--ink)", fontSize: 15, marginBottom: 4 }}>
                Couldn't load reports
              </p>
              <p style={{ fontSize: 13 }}>{fetchError}</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={fetchReports}>
              Try again
            </button>
          </div>
        )}

        {/* Skeleton loading matching real card shape */}
        {loading && !fetchError && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 stagger">
            {Array.from({ length: 8 }).map((_, i) => (
              <ReportCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Results grid */}
        {!loading && !fetchError && reports.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 stagger">
            {reports.map((report) => (
              <ReportCard key={report.id} report={report} />
            ))}
          </div>
        )}

        {/* Empty state with clear next actions */}
        {!loading && !fetchError && reports.length === 0 && (
          <div
            className="flex flex-col items-center text-center py-16 gap-4 mx-auto animate-in"
            style={{ maxWidth: 420 }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: "var(--brand-glow)",
                border: "1px solid var(--brand)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <PackageSearch style={{ width: 28, height: 28, color: "var(--brand)" }} />
            </div>

            <div>
              <h3
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: 18,
                  color: "var(--ink)",
                  marginBottom: 6,
                }}
              >
                {hasActiveFilters
                  ? "No items match your search"
                  : "No reports yet"}
              </h3>
              <p style={{ fontSize: 14, color: "var(--muted)", lineHeight: "22px" }}>
                {hasActiveFilters
                  ? "Try a different keyword, clear your date range, or reset filters to see all campus items."
                  : "Submit the first report to help reconnect lost items with their owners."}
              </p>
            </div>

            <div className="flex gap-2.5">
              {hasActiveFilters && (
                <button className="btn btn-secondary btn-sm" onClick={resetFilters}>
                  <RotateCcw style={{ width: 14, height: 14 }} />
                  Clear filters
                </button>
              )}
              <Link
                href="/report/new"
                className="btn btn-primary btn-sm"
                style={{ textDecoration: "none" }}
              >
                <Plus style={{ width: 14, height: 14 }} />
                Submit a Report
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
