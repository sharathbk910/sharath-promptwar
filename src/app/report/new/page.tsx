"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Upload,
  X,
  Camera,
  MapPin,
  Calendar,
  User,
  Mail,
  FileText,
  Tag,
  Sparkles,
  AlertCircle,
  Check,
} from "lucide-react";

const CATEGORIES = [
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

const CAMPUS_LOCATIONS = [
  "Main Library 2nd Floor",
  "Science Center Room 101",
  "Campus Recreation Gym",
  "Student Union Dining Patio",
  "Engineering Hall Lobby",
  "North Quad Courtyard",
  "Campus Bookstore",
];

export default function NewReportPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const initialType = searchParams.get("type") === "found" ? "found" : "lost";
  const [type, setType] = useState<"lost" | "found">(initialType);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Bags");
  const [location, setLocation] = useState("");
  
  // Format current datetime for input
  const getDefaultDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };
  
  const [eventTime, setEventTime] = useState(getDefaultDateTime());
  const [reporterName, setReporterName] = useState("");
  const [reporterContact, setReporterContact] = useState("");

  // Photo upload states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Update type if URL query changes
  useEffect(() => {
    const qType = searchParams.get("type");
    if (qType === "found" || qType === "lost") {
      setType(qType);
    }
  }, [searchParams]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setErrorMsg("Photo must be less than 10MB");
        return;
      }
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setErrorMsg(null);
    }
  };

  const removePhoto = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Validation
    if (!title.trim()) {
      setErrorMsg("Please provide an item title.");
      return;
    }
    if (!description.trim()) {
      setErrorMsg("Please describe the item to assist with automatic matching.");
      return;
    }
    if (!location.trim()) {
      setErrorMsg("Please provide the campus location where the item was lost or found.");
      return;
    }
    if (!reporterName.trim() || !reporterContact.trim()) {
      setErrorMsg("Please provide your name and contact information.");
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("type", type);
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("category", category);
      formData.append("location", location.trim());
      formData.append("eventTime", new Date(eventTime).toISOString());
      formData.append("reporterName", reporterName.trim());
      formData.append("reporterContact", reporterContact.trim());

      if (selectedFile) {
        formData.append("photo", selectedFile);
      }

      const res = await fetch("/api/reports", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit report");
      }

      // Redirect directly to the report's detail view to inspect possible matches
      router.push(`/report/${data.report.id}`);
    } catch (err: any) {
      console.error("Submission error:", err);
      setErrorMsg(err.message || "An unexpected error occurred. Please try again.");
      setIsSubmitting(false);
    }
  };

  const isLost = type === "lost";

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto space-y-6">
      {/* Back Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Reports</span>
        </Link>
      </div>

      {/* Main Form Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
        {/* Glow Header Accent */}
        <div
          className={`absolute top-0 left-0 right-0 h-1.5 transition-colors duration-300 ${
            isLost ? "bg-gradient-to-r from-rose-500 via-red-500 to-amber-500" : "bg-gradient-to-r from-emerald-400 via-teal-500 to-indigo-500"
          }`}
        />

        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span
              className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                isLost
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                  : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
              }`}
            >
              New Campus Report
            </span>
            <span className="text-xs text-slate-400 font-medium">Instant AI Match</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            {isLost ? "Report a Lost Item" : "Report a Found Item"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Provide details below. Our matching system will instantly cross-reference your report against existing reports.
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-3">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 1. Report Type Switcher */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              1. What kind of report is this?
            </label>
            <div className="grid grid-cols-2 gap-3 p-1.5 bg-slate-900/90 rounded-2xl border border-slate-800">
              <button
                type="button"
                onClick={() => setType("lost")}
                className={`py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                  isLost
                    ? "bg-rose-500 text-white shadow-lg shadow-rose-500/25 ring-2 ring-rose-400/40"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                I Lost Something
              </button>

              <button
                type="button"
                onClick={() => setType("found")}
                className={`py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                  !isLost
                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/25 ring-2 ring-emerald-400/40"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <Check className="w-4 h-4" />
                I Found Something
              </button>
            </div>
          </div>

          {/* 2. Item Details (Title, Category, Description) */}
          <div className="space-y-4 pt-2">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
              2. Item Information
            </label>

            {/* Title */}
            <div>
              <label className="block text-xs text-slate-300 font-medium mb-1">
                Item Title <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                placeholder={isLost ? "e.g., Black Jansport Backpack with stickers" : "e.g., Apple AirPods in White Case"}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Category Dropdown */}
            <div>
              <label className="block text-xs text-slate-300 font-medium mb-1">
                Category <span className="text-rose-400">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs text-slate-300 font-medium mb-1">
                Detailed Description <span className="text-rose-400">*</span>
              </label>
              <textarea
                required
                rows={3}
                placeholder="Include color, brand, distinct marks, stickers, contents, or defining characteristics to boost similarity match accuracy..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none leading-relaxed"
              />
            </div>
          </div>

          {/* 3. Location & Time */}
          <div className="space-y-4 pt-2">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
              3. Where & When
            </label>

            {/* Location with Quick Chips */}
            <div>
              <label className="block text-xs text-slate-300 font-medium mb-1">
                Campus Location <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g., Main Library 2nd Floor Study Room 204"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Quick campus shortcuts */}
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="text-[11px] text-slate-400 py-0.5">Presets:</span>
                {CAMPUS_LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocation(loc)}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>

            {/* Date and Time */}
            <div>
              <label className="block text-xs text-slate-300 font-medium mb-1">
                Approximate Date & Time <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <input
                  type="datetime-local"
                  required
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* 4. Photo Upload (Optional) */}
          <div className="space-y-3 pt-2">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
              4. Photo (Optional)
            </label>

            {previewUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-900 max-w-sm">
                <img
                  src={previewUrl}
                  alt="Item Preview"
                  className="w-full h-48 object-cover"
                />
                <button
                  type="button"
                  onClick={removePhoto}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-950/80 text-rose-400 hover:text-white hover:bg-rose-600 transition-colors"
                  title="Remove photo"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="p-2 text-[11px] text-slate-400 truncate bg-slate-950/80 border-t border-slate-800">
                  {selectedFile?.name}
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 hover:border-indigo-500/60 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-slate-900/40 hover:bg-slate-900/80 group"
              >
                <Camera className="w-8 h-8 text-slate-400 group-hover:text-indigo-400 mx-auto mb-2 transition-colors" />
                <p className="text-xs font-semibold text-slate-300">
                  Click to upload a photo of the item
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  PNG, JPG, WEBP up to 10MB
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {/* 5. Contact Information */}
          <div className="space-y-4 pt-2">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
              5. Your Contact Details
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">
                  Your Full Name <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Alex Rivera"
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">
                  Contact Email or Phone <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="alex@campus.edu or (555) 019-2834"
                    value={reporterContact}
                    onChange={(e) => setReporterContact(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-slate-800">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 shadow-xl transition-all duration-200 active:scale-[0.99] ${
                isLost
                  ? "bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 shadow-rose-600/25"
                  : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-emerald-600/25"
              } ${isSubmitting ? "opacity-75 cursor-not-allowed" : ""}`}
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Submitting & Computing Matches...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Submit Report & Check Matches</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
