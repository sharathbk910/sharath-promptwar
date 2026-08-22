"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { Search, Plus, Menu, X, Bell, CheckCircle2, MessageSquare, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  lostReportId: string;
  foundReportId: string;
  lostItemTitle?: string;
  ownerName?: string;
  finderName?: string;
  location?: string;
  createdAt: string;
}

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  // Fetch real notifications from confirmed matches
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch("/api/notifications");
        const data = await res.json();
        if (data.success && Array.isArray(data.notifications)) {
          setNotifications(data.notifications);
        }
      } catch (err) {
        console.error("Failed to load notifications:", err);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          background: "var(--canvas)",
          borderBottom: "1px solid var(--border)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
        }}
      >
        <div
          className="mx-auto px-4 sm:px-6 lg:px-8"
          style={{ maxWidth: 1200 }}
        >
          <div className="flex items-center justify-between" style={{ height: 68 }}>
            {/* BackToYou AI Wordmark & Brand Icon */}
            <Link
              href="/"
              className="flex items-center gap-3 group"
              style={{ textDecoration: "none" }}
            >
              {/* Icon Mark */}
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: "linear-gradient(135deg, var(--brand) 0%, #3B82F6 50%, var(--found) 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 3px 12px var(--brand-glow)",
                  flexShrink: 0,
                  transition: "transform 180ms ease",
                }}
                className="group-hover:scale-105"
              >
                <Sparkles style={{ width: 19, height: 19, color: "#fff" }} />
              </div>

              <div>
                {/* Wordmark */}
                <div className="flex items-center gap-2">
                  <span
                    style={{
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontWeight: 700,
                      fontSize: 19,
                      color: "var(--ink)",
                      letterSpacing: "-0.03em",
                      lineHeight: 1,
                    }}
                  >
                    BackToYou
                  </span>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 11,
                      fontWeight: 700,
                      padding: "2px 6px",
                      borderRadius: 6,
                      background: "linear-gradient(90deg, var(--brand), var(--found))",
                      color: "#FFFFFF",
                      letterSpacing: "0.05em",
                      lineHeight: 1,
                    }}
                  >
                    AI
                  </span>
                </div>
                {/* Tagline */}
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--muted)",
                    fontWeight: 500,
                    lineHeight: 1,
                    marginTop: 3,
                  }}
                  className="hidden sm:block"
                >
                  Because your stuff should find its way back to you.
                </div>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1.5">
              <Link
                href="/"
                className={`nav-link ${pathname === "/" ? "active" : ""}`}
                style={{ textDecoration: "none" }}
              >
                <Search style={{ width: 15, height: 15 }} />
                Browse
              </Link>

              <Link
                href="/report/new?type=lost"
                className="nav-link"
                style={{ textDecoration: "none" }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "var(--lost)",
                    flexShrink: 0,
                  }}
                />
                Report Lost
              </Link>

              <Link
                href="/report/new?type=found"
                className="nav-link"
                style={{ textDecoration: "none" }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "var(--found)",
                    flexShrink: 0,
                  }}
                />
                Report Found
              </Link>
            </nav>

            {/* Desktop Actions: Theme Toggle + Notification Bell + Submit CTA */}
            <div className="flex items-center gap-2.5">
              {/* Theme Toggle Button (Light / Dark) */}
              <ThemeToggle />

              {/* Notification Bell Dropdown */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen(!notifOpen)}
                  className="btn btn-secondary btn-sm relative"
                  style={{ width: 36, height: 36, padding: 0, borderRadius: 9 }}
                  aria-label="Item Found Alerts"
                  title="View Item Found Alerts"
                >
                  <Bell style={{ width: 16, height: 16, color: "var(--ink)" }} />
                  {notifications.length > 0 && (
                    <span
                      style={{
                        position: "absolute",
                        top: -3,
                        right: -3,
                        background: "var(--found)",
                        color: "#fff",
                        fontSize: 10,
                        fontWeight: 700,
                        borderRadius: "50%",
                        width: 17,
                        height: 17,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "2px solid var(--surface)",
                        boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
                      }}
                    >
                      {notifications.length}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown Panel */}
                {notifOpen && (
                  <div
                    className="card animate-in"
                    style={{
                      position: "absolute",
                      right: 0,
                      top: "calc(100% + 8px)",
                      width: 340,
                      maxWidth: "92vw",
                      zIndex: 100,
                      padding: "16px",
                      boxShadow: "var(--shadow-hover)",
                    }}
                  >
                    <div className="flex items-center justify-between pb-2.5 mb-3" style={{ borderBottom: "1px solid var(--border)" }}>
                      <div className="flex items-center gap-1.5">
                        <MessageSquare style={{ width: 15, height: 15, color: "var(--brand)" }} />
                        <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 13, color: "var(--ink)" }}>
                          Item Recovery Alerts
                        </span>
                      </div>
                      {notifications.length > 0 ? (
                        <span className="badge badge-brand" style={{ fontSize: 10 }}>
                          {notifications.length} {notifications.length === 1 ? "New Match" : "New Matches"}
                        </span>
                      ) : (
                        <span style={{ fontSize: 11, color: "var(--muted)" }}>0 alerts</span>
                      )}
                    </div>

                    {notifications.length > 0 ? (
                      <div className="flex flex-col gap-2.5 max-h-72 overflow-y-auto pr-1">
                        {notifications.map((n) => (
                          <Link
                            key={n.id}
                            href={`/report/${n.lostReportId}`}
                            onClick={() => setNotifOpen(false)}
                            className="p-3 rounded-lg block transition-all hover:bg-[var(--surface-hover)]"
                            style={{
                              border: "1px solid var(--border)",
                              background: "var(--surface)",
                              textDecoration: "none",
                            }}
                          >
                            <div className="flex items-center gap-1.5 mb-1 text-xs font-bold" style={{ color: "var(--found)" }}>
                              <CheckCircle2 style={{ width: 13, height: 13 }} />
                              <span>{n.title}</span>
                            </div>
                            <p style={{ fontSize: 12, color: "var(--muted)", margin: 0, lineHeight: "16px" }}>
                              {n.message}
                            </p>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="py-6 text-center space-y-1">
                        <div className="text-xs font-semibold" style={{ color: "var(--ink)" }}>
                          All caught up!
                        </div>
                        <div className="text-xs" style={{ color: "var(--muted)", maxWidth: 240, margin: "0 auto", lineHeight: "16px" }}>
                          When an item you lost or found is matched and verified, you'll receive a real-time recovery alert here.
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Submit Report CTA */}
              <Link
                href="/report/new"
                className="hidden md:inline-flex btn btn-primary btn-sm"
                style={{ textDecoration: "none" }}
              >
                <Plus style={{ width: 15, height: 15 }} />
                Submit Report
              </Link>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen(true)}
                className="md:hidden btn-ghost btn btn-sm"
                aria-label="Open navigation menu"
                style={{ padding: "8px" }}
              >
                <Menu style={{ width: 20, height: 20 }} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            display: "flex",
          }}
        >
          <div
            style={{ flex: 1, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
            onClick={() => setMobileOpen(false)}
          />

          <div
            style={{
              width: 300,
              background: "var(--surface)",
              borderLeft: "1px solid var(--border)",
              display: "flex",
              flexDirection: "column",
              padding: "24px 20px",
              gap: 8,
              boxShadow: "var(--shadow-hover)",
              animation: "fade-up 0.2s ease-out",
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontWeight: 700,
                    fontSize: 16,
                    color: "var(--ink)",
                  }}
                >
                  BackToYou
                </span>
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 10,
                    fontWeight: 700,
                    padding: "2px 5px",
                    borderRadius: 4,
                    background: "linear-gradient(90deg, var(--brand), var(--found))",
                    color: "#FFFFFF",
                  }}
                >
                  AI
                </span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="btn btn-ghost btn-sm"
                aria-label="Close navigation"
                style={{ padding: 6 }}
              >
                <X style={{ width: 18, height: 18 }} />
              </button>
            </div>

            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={`nav-link ${pathname === "/" ? "active" : ""}`}
              style={{ textDecoration: "none", padding: "10px 14px" }}
            >
              <Search style={{ width: 16, height: 16 }} />
              Browse all reports
            </Link>

            <Link
              href="/report/new?type=lost"
              onClick={() => setMobileOpen(false)}
              className="nav-link"
              style={{ textDecoration: "none", padding: "10px 14px" }}
            >
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--lost)", flexShrink: 0 }} />
              Report a lost item
            </Link>

            <Link
              href="/report/new?type=found"
              onClick={() => setMobileOpen(false)}
              className="nav-link"
              style={{ textDecoration: "none", padding: "10px 14px" }}
            >
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--found)", flexShrink: 0 }} />
              Report a found item
            </Link>

            <div style={{ marginTop: 12 }}>
              <Link
                href="/report/new"
                onClick={() => setMobileOpen(false)}
                className="btn btn-primary"
                style={{ textDecoration: "none", width: "100%", justifyContent: "center" }}
              >
                <Plus style={{ width: 16, height: 16 }} />
                Submit New Report
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
