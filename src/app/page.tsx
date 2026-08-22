"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  PlusCircle,
  Sparkles,
  Calendar,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  Compass,
  CheckCircle2,
  PackageSearch,
} from "lucide-react";
import { ReportCard, ReportItem } from "@/components/ReportCard";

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
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("All Categories");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Fetch reports from API with query params
  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedType !== "all") params.set("type", selectedType);
      if (selectedCategory !== "All Categories")
        params.set("category", selectedCategory);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);

      const res = await fetch(`/api/reports?${params.toString()}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.reports)) {
        setReports(data.reports);
      }
    } catch (err) {
      console.error("Failed to fetch reports:", err);
    } finally {
      setLoading(false);
    }
  }, [selectedType, selectedCategory, searchQuery, dateFrom, dateTo]);

  // Debounced search / filter trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReports();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchReports]);

  // Stats calculation
  const totalReports = reports.length;
  const lostCount = reports.filter((r) => r.type === "lost").length;
  const foundCount = reports.filter((r) => r.type === "found").length;
  const matchedCount = reports.filter((r) => r.status === "matched").length;

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedType("all");
    setSelectedCategory("All Categories");
    setDateFrom("");
    setDateTo("");
  };

  const hasActiveFilters =
    selectedType !== "all" ||
    selectedCategory !== "All Categories" ||
    Boolean(searchQuery.trim()) ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Hero Banner Section */}
      <div className="relative rounded-3xl p-8 sm:p-10 overflow-hidden glass-panel-glow border border-indigo-500/20">
        {/* Background glow effects */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-20 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Smart Jaccard & Proximity Match Engine</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Campus Lost & Found,{" "}
              <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-emerald-400 bg-clip-text text-transparent">
                Intelligently Matched.
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Report lost items or items you found around campus. Our matching
              engine instantly cross-references keywords, categories, locations,
              and timestamps to connect items with their rightful owners.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full md:w-auto">
            <Link
              href="/report/new?type=lost"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/25 transition-all duration-200 active:scale-95"
            >
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              I Lost Something
            </Link>
            <Link
              href="/report/new?type=found"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/25 transition-all duration-200 active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              I Found Something
            </Link>
          </div>
        </div>

        {/* Live Counters Ribbon */}
        <div className="mt-8 pt-6 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-900/60 rounded-xl p-3.5 border border-slate-800">
            <span className="text-xs text-slate-400 block font-medium">Total Reports</span>
            <span className="text-2xl font-bold text-white font-mono">{totalReports}</span>
          </div>
          <div className="bg-rose-950/20 rounded-xl p-3.5 border border-rose-900/30">
            <span className="text-xs text-rose-300 block font-medium">Lost Items</span>
            <span className="text-2xl font-bold text-rose-400 font-mono">{lostCount}</span>
          </div>
          <div className="bg-emerald-950/20 rounded-xl p-3.5 border border-emerald-900/30">
            <span className="text-xs text-emerald-300 block font-medium">Found Items</span>
            <span className="text-2xl font-bold text-emerald-400 font-mono">{foundCount}</span>
          </div>
          <div className="bg-indigo-950/20 rounded-xl p-3.5 border border-indigo-900/30">
            <span className="text-xs text-indigo-300 block font-medium">Resolved Matches</span>
            <span className="text-2xl font-bold text-indigo-400 font-mono">{matchedCount}</span>
          </div>
        </div>
      </div>

      {/* Search & Filter Control Bar */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Main Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by keywords (e.g. 'black backpack', 'macbook', 'keys')..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/70 text-slate-100 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Type Segmented Controls */}
          <div className="flex items-center p-1 rounded-xl bg-slate-900/90 border border-slate-700/70 shrink-0">
            <button
              onClick={() => setSelectedType("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                selectedType === "all"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              All Items
            </button>
            <button
              onClick={() => setSelectedType("lost")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                selectedType === "lost"
                  ? "bg-rose-500 text-white shadow-sm"
                  : "text-slate-400 hover:text-rose-300"
              }`}
            >
              Lost Only
            </button>
            <button
              onClick={() => setSelectedType("found")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                selectedType === "found"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-emerald-300"
              }`}
            >
              Found Only
            </button>
          </div>

          {/* Category Dropdown */}
          <div className="shrink-0">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full md:w-auto px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/70 text-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-slate-900 text-white">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Toggle Button */}
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-medium border transition-colors ${
              showAdvancedFilters || dateFrom || dateTo
                ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/40"
                : "bg-slate-900/80 text-slate-400 border-slate-700/70 hover:text-slate-200"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Dates</span>
          </button>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              title="Reset all filters"
              className="p-2.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors shrink-0 flex items-center justify-center"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Date Range Drawer (if toggled) */}
        {showAdvancedFilters && (
          <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <span className="text-slate-300 font-medium">Date Range:</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400">From:</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400">To:</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {(dateFrom || dateTo) && (
              <button
                onClick={() => {
                  setDateFrom("");
                  setDateTo("");
                }}
                className="text-indigo-400 hover:underline font-medium"
              >
                Clear Dates
              </button>
            )}
          </div>
        )}
      </div>

      {/* Reports Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            <span>Campus Item Reports</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
              {reports.length}
            </span>
          </h2>
          
          <span className="text-xs text-slate-400">
            Click any report to view AI-ranked matches
          </span>
        </div>

        {/* Loading Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div
                key={n}
                className="rounded-2xl bg-slate-900/60 border border-slate-800 h-80 animate-pulse p-4 flex flex-col justify-between"
              >
                <div className="w-full h-40 bg-slate-800/60 rounded-xl mb-3" />
                <div className="space-y-2">
                  <div className="w-20 h-4 bg-slate-800 rounded" />
                  <div className="w-full h-5 bg-slate-800 rounded" />
                  <div className="w-2/3 h-3 bg-slate-800 rounded" />
                </div>
                <div className="w-full h-6 bg-slate-800/40 rounded mt-4" />
              </div>
            ))}
          </div>
        ) : reports.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {reports.map((report) => (
              <ReportCard key={report.id} report={report} />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-3xl glass-panel p-12 text-center border border-slate-800/80 space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mx-auto flex items-center justify-center">
              <PackageSearch className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">No reports match your filters</h3>
              <p className="text-xs text-slate-400 mt-1">
                Try searching for different keywords, clearing date filters, or switch categories.
              </p>
            </div>
            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={resetFilters}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                Reset All Filters
              </button>
              <Link
                href="/report/new"
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
              >
                Create New Report
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
