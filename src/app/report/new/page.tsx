"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  X,
  Camera,
  MapPin,
  User,
  Mail,
  Check,
  AlertCircle,
  Loader2,
  Sparkles,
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

function NewReportInner() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialType = searchParams.get("type") === "found" ? "found" : "lost";
  const [type, setType]                   = useState<"lost" | "found">(initialType);
  const [title, setTitle]                 = useState("");
  const [description, setDescription]    = useState("");
  const [category, setCategory]           = useState("Bags");
  const [location, setLocation]           = useState("");
  const [eventTime, setEventTime]         = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  });
  const [reporterName, setReporterName]       = useState("");
  const [reporterContact, setReporterContact] = useState("");
  const [selectedFile, setSelectedFile]       = useState<File | null>(null);
  const [previewUrl, setPreviewUrl]           = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting]       = useState(false);
  const [errorMsg, setErrorMsg]               = useState<string | null>(null);

  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const q = searchParams.get("type");
    if (q === "found" || q === "lost") setType(q);
  }, [searchParams]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg("Photo must be less than 10 MB.");
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrorMsg(null);
  };

  const removePhoto = () => {
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const markTouched = (field: string) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const fieldErrors: Record<string, string> = {};
  if (touched.title && !title.trim())
    fieldErrors.title = "Please provide an item title.";
  if (touched.description && !description.trim())
    fieldErrors.description = "A description helps the matching engine find the right item.";
  if (touched.location && !location.trim())
    fieldErrors.location = "Campus location is required.";
  if (touched.reporterName && !reporterName.trim())
    fieldErrors.reporterName = "Your name is required.";
  if (touched.reporterContact && !reporterContact.trim())
    fieldErrors.reporterContact = "Contact info is required so people can reach you.";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ title: true, description: true, location: true, reporterName: true, reporterContact: true });
    setErrorMsg(null);

    if (!title.trim() || !description.trim() || !location.trim() || !reporterName.trim() || !reporterContact.trim()) {
      setErrorMsg("Please fill in all required fields before submitting.");
      return;
    }

    setIsSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("type", type);
      fd.append("title", title.trim());
      fd.append("description", description.trim());
      fd.append("category", category);
      fd.append("location", location.trim());
      fd.append("eventTime", new Date(eventTime).toISOString());
      fd.append("reporterName", reporterName.trim());
      fd.append("reporterContact", reporterContact.trim());
      if (selectedFile) fd.append("photo", selectedFile);

      const res  = await fetch("/api/reports", { method: "POST", body: fd });
      const data = await res.json();

      if (!res.ok || !data.success) throw new Error(data.error || "Submission failed.");
      router.push(`/report/${data.report.id}`);
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred. Please try again.");
      setIsSubmitting(false);
    }
  };

  const isLost = type === "lost";
  const typeColor = isLost ? "var(--lost)" : "var(--found)";

  const Label = ({ htmlFor, required, children }: { htmlFor?: string; required?: boolean; children: React.ReactNode }) => (
    <label htmlFor={htmlFor} className="label">
      {children}
      {required && <span style={{ color: "#E03E2D", marginLeft: 2 }} aria-hidden>*</span>}
    </label>
  );

  const FieldError = ({ msg }: { msg?: string }) =>
    msg ? (
      <div
        className="flex items-center gap-1.5 mt-1"
        style={{ fontSize: 12, color: "#E03E2D" }}
        role="alert"
      >
        <AlertCircle style={{ width: 12, height: 12, flexShrink: 0 }} />
        {msg}
      </div>
    ) : null;

  return (
    <div
      className="mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6"
      style={{ maxWidth: 680 }}
    >
      {/* Back link */}
      <Link
        href="/"
        className="flex items-center gap-1.5 animate-in"
        style={{ textDecoration: "none", fontSize: 13, color: "var(--muted)", fontWeight: 500 }}
      >
        <ArrowLeft style={{ width: 14, height: 14 }} />
        All Reports
      </Link>

      {/* Form card */}
      <div
        className="card animate-in"
        style={{ overflow: "hidden", animationDelay: "30ms" }}
      >
        {/* Type colour bar */}
        <div style={{ height: 4, background: typeColor, transition: "background 200ms ease" }} />

        <div style={{ padding: "28px 28px 32px" }}>
          {/* Page heading */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`badge ${isLost ? "badge-lost" : "badge-found"}`}
              >
                {isLost ? "Lost Item" : "Found Item"}
              </span>
              <span style={{ fontSize: 12, color: "var(--muted)" }}>Instant match on submit</span>
            </div>
            <h1
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 700,
                fontSize: 26,
                letterSpacing: "-0.03em",
                color: "var(--ink)",
              }}
            >
              {isLost ? "Report a Lost Item" : "Report a Found Item"}
            </h1>
            <p style={{ fontSize: 14, color: "var(--muted)", marginTop: 4 }}>
              The more detail you add, the better the matching engine works.
            </p>
          </div>

          {/* Global error */}
          {errorMsg && (
            <div
              className="flex items-center gap-2 mb-5 p-3 rounded-lg"
              style={{
                background: "var(--lost-bg)",
                border: "1px solid var(--lost-border)",
                fontSize: 13,
                color: "var(--lost)",
              }}
              role="alert"
            >
              <AlertCircle style={{ width: 15, height: 15, flexShrink: 0 }} />
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* ── Section 1: Report Type ─────────────────────────── */}
            <fieldset style={{ border: "none", padding: 0, marginBottom: 24 }}>
              <legend className="label" style={{ marginBottom: 8 }}>What kind of report?</legend>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 8,
                  padding: 6,
                  background: "var(--surface-hover)",
                  borderRadius: 10,
                  border: "1px solid var(--border)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setType("lost")}
                  style={{
                    padding: "10px 16px",
                    borderRadius: 7,
                    border: "none",
                    cursor: "pointer",
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontWeight: 700,
                    fontSize: 14,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    transition: "all 180ms ease",
                    background: isLost ? "var(--lost)" : "transparent",
                    color: isLost ? "#fff" : "var(--muted)",
                    boxShadow: isLost ? "0 2px 8px rgba(232,135,61,0.35)" : "none",
                  }}
                >
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: "50%",
                      background: isLost ? "rgba(255,255,255,0.7)" : "var(--lost)",
                      flexShrink: 0,
                    }}
                  />
                  I Lost Something
                </button>
                <button
                  type="button"
                  onClick={() => setType("found")}
                  style={{
                    padding: "10px 16px",
                    borderRadius: 7,
                    border: "none",
                    cursor: "pointer",
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontWeight: 700,
                    fontSize: 14,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    transition: "all 180ms ease",
                    background: !isLost ? "var(--found)" : "transparent",
                    color: !isLost ? "#fff" : "var(--muted)",
                    boxShadow: !isLost ? "0 2px 8px rgba(31,169,138,0.35)" : "none",
                  }}
                >
                  <Check style={{ width: 15, height: 15 }} />
                  I Found Something
                </button>
              </div>
            </fieldset>

            <hr className="divider" style={{ marginBottom: 20 }} />

            {/* ── Section 2: Item Info ───────────────────────────── */}
            <div className="space-y-4" style={{ marginBottom: 20 }}>
              <div className="section-label">Item information</div>

              {/* Title */}
              <div>
                <Label htmlFor="title" required>Item title</Label>
                <input
                  id="title"
                  type="text"
                  className="input"
                  placeholder={isLost ? "e.g. Black Jansport backpack with stickers" : "e.g. Apple AirPods in white case"}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={() => markTouched("title")}
                  style={fieldErrors.title ? { borderColor: "#E03E2D", boxShadow: "0 0 0 3px rgba(224,62,45,0.10)" } : {}}
                  aria-describedby={fieldErrors.title ? "title-err" : undefined}
                />
                <FieldError msg={fieldErrors.title} />
              </div>

              {/* Category */}
              <div>
                <Label htmlFor="category" required>Category</Label>
                <select
                  id="category"
                  className="input"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{ cursor: "pointer", background: "var(--surface)", color: "var(--ink)" }}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} style={{ background: "var(--surface)", color: "var(--ink)" }}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description" required>Description</Label>
                <textarea
                  id="description"
                  className="input"
                  rows={4}
                  placeholder="Include colour, brand, distinctive marks, stickers, contents, or any detail that helps identify the item…"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onBlur={() => markTouched("description")}
                  style={{
                    resize: "vertical",
                    lineHeight: "22px",
                    ...(fieldErrors.description ? { borderColor: "#E03E2D", boxShadow: "0 0 0 3px rgba(224,62,45,0.10)" } : {}),
                  }}
                  aria-describedby={fieldErrors.description ? "desc-err" : undefined}
                />
                <FieldError msg={fieldErrors.description} />
              </div>
            </div>

            <hr className="divider" style={{ marginBottom: 20 }} />

            {/* ── Section 3: Where & When ────────────────────────── */}
            <div className="space-y-4" style={{ marginBottom: 20 }}>
              <div className="section-label">Where &amp; when</div>

              {/* Location */}
              <div>
                <Label htmlFor="location" required>Campus location</Label>
                <div style={{ position: "relative" }}>
                  <MapPin
                    style={{
                      position: "absolute",
                      left: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      width: 15,
                      height: 15,
                      color: "var(--muted)",
                      pointerEvents: "none",
                    }}
                  />
                  <input
                    id="location"
                    type="text"
                    className="input input-icon-left"
                    placeholder="e.g. Main Library 2nd Floor, Room 204"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    onBlur={() => markTouched("location")}
                    style={fieldErrors.location ? { borderColor: "#E03E2D" } : {}}
                  />
                </div>

                {/* Location preset chips */}
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {CAMPUS_LOCATIONS.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      className="location-chip"
                      onClick={() => setLocation(loc)}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
                <FieldError msg={fieldErrors.location} />
              </div>

              {/* Date & time */}
              <div>
                <Label htmlFor="eventTime" required>Approximate date &amp; time</Label>
                <input
                  id="eventTime"
                  type="datetime-local"
                  className="input"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  style={{ background: "var(--surface)", color: "var(--ink)" }}
                />
              </div>
            </div>

            <hr className="divider" style={{ marginBottom: 20 }} />

            {/* ── Section 4: Photo ───────────────────────────────── */}
            <div style={{ marginBottom: 20 }}>
              <div className="section-label" style={{ marginBottom: 8 }}>Photo (optional)</div>

              {previewUrl ? (
                <div
                  style={{
                    position: "relative",
                    borderRadius: 10,
                    overflow: "hidden",
                    border: "1px solid var(--border)",
                    maxWidth: 300,
                  }}
                >
                  <img
                    src={previewUrl}
                    alt="Item preview"
                    style={{ width: "100%", height: 180, objectFit: "cover", display: "block" }}
                  />
                  <button
                    type="button"
                    onClick={removePhoto}
                    aria-label="Remove photo"
                    style={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: "var(--surface)",
                      border: "1px solid var(--border)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      color: "#E03E2D",
                      boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                    }}
                  >
                    <X style={{ width: 14, height: 14 }} />
                  </button>
                  <div
                    style={{
                      padding: "6px 10px",
                      fontSize: 11,
                      color: "var(--muted)",
                      background: "var(--surface)",
                      borderTop: "1px solid var(--border)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {selectedFile?.name}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    width: "100%",
                    padding: "24px 16px",
                    border: "1.5px dashed var(--border)",
                    borderRadius: 10,
                    background: "var(--surface-hover)",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 8,
                    transition: "all 180ms ease",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = "var(--brand)";
                    (e.currentTarget as HTMLElement).style.background = "var(--brand-glow)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.borderColor = "var(--border)";
                    (e.currentTarget as HTMLElement).style.background = "var(--surface-hover)";
                  }}
                  aria-label="Upload photo"
                >
                  <Camera style={{ width: 24, height: 24, color: "var(--muted)" }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)" }}>
                    Click to upload a photo
                  </span>
                  <span style={{ fontSize: 12, color: "var(--muted)" }}>
                    PNG, JPG, WEBP — max 10 MB
                  </span>
                </button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
                aria-label="Photo file input"
              />
            </div>

            <hr className="divider" style={{ marginBottom: 20 }} />

            {/* ── Section 5: Contact ─────────────────────────────── */}
            <div style={{ marginBottom: 28 }}>
              <div className="section-label" style={{ marginBottom: 8 }}>Your contact details</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <Label htmlFor="reporterName" required>Full name</Label>
                  <div style={{ position: "relative" }}>
                    <User
                      style={{
                        position: "absolute",
                        left: 12,
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: 15,
                        height: 15,
                        color: "var(--muted)",
                        pointerEvents: "none",
                      }}
                    />
                    <input
                      id="reporterName"
                      type="text"
                      className="input input-icon-left"
                      placeholder="Alex Rivera"
                      value={reporterName}
                      onChange={(e) => setReporterName(e.target.value)}
                      onBlur={() => markTouched("reporterName")}
                      style={fieldErrors.reporterName ? { borderColor: "#E03E2D" } : {}}
                    />
                  </div>
                  <FieldError msg={fieldErrors.reporterName} />
                </div>

                {/* Contact */}
                <div>
                  <Label htmlFor="reporterContact" required>Email or phone</Label>
                  <div style={{ position: "relative" }}>
                    <Mail
                      style={{
                        position: "absolute",
                        left: 12,
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: 15,
                        height: 15,
                        color: "var(--muted)",
                        pointerEvents: "none",
                      }}
                    />
                    <input
                      id="reporterContact"
                      type="text"
                      className="input input-icon-left"
                      placeholder="alex@campus.edu or (555) 000-1234"
                      value={reporterContact}
                      onChange={(e) => setReporterContact(e.target.value)}
                      onBlur={() => markTouched("reporterContact")}
                      style={fieldErrors.reporterContact ? { borderColor: "#E03E2D" } : {}}
                    />
                  </div>
                  <FieldError msg={fieldErrors.reporterContact} />
                </div>
              </div>
            </div>

            {/* ── Submit ─────────────────────────────────────────── */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`btn ${isLost ? "btn-lost" : "btn-found"}`}
              style={{ width: "100%", fontSize: 15, padding: "13px 24px" }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 style={{ width: 16, height: 16, animation: "spin 1s linear infinite" }} />
                  Submitting &amp; computing matches…
                </>
              ) : (
                <>
                  {isLost ? (
                    <span style={{ width: 9, height: 9, borderRadius: "50%", background: "rgba(255,255,255,0.7)", flexShrink: 0 }} />
                  ) : (
                    <Check style={{ width: 16, height: 16 }} />
                  )}
                  Submit Report &amp; See Matches
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

export default function NewReportPage() {
  return (
    <Suspense>
      <NewReportInner />
    </Suspense>
  );
}
