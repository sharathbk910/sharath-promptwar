"use client";

import { signIn, getSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Github } from "lucide-react";

// Simple Google icon SVG
function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [loadingProvider, setLoadingProvider] = useState<string | null>(null);

  // Redirect if already signed in
  useEffect(() => {
    getSession().then((session) => {
      if (session) router.replace("/");
    });
  }, [router]);

  const handleSignIn = async (provider: "google" | "github") => {
    setLoadingProvider(provider);
    await signIn(provider, { callbackUrl: "/" });
  };

  return (
    <>
      {/* ── Inject theme-aware styles ───────────────────────── */}
      <style>{`
        .login-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 20px;
          padding: 48px 44px;
          width: 100%;
          max-width: 420px;
          box-shadow: var(--shadow-hover);
          animation: fade-up 0.35s ease-out;
        }
        .oauth-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          padding: 13px 20px;
          border-radius: 11px;
          border: 1.5px solid var(--border);
          background: var(--canvas);
          color: var(--ink);
          font-size: 14px;
          font-weight: 600;
          font-family: 'Inter', sans-serif;
          cursor: pointer;
          transition: all 0.18s ease;
          text-decoration: none;
          letter-spacing: -0.01em;
        }
        .oauth-btn:hover:not(:disabled) {
          background: var(--surface-hover);
          border-color: var(--brand);
          transform: translateY(-1px);
          box-shadow: 0 4px 16px var(--brand-glow);
        }
        .oauth-btn:active:not(:disabled) {
          transform: translateY(0px);
        }
        .oauth-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .login-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          color: var(--muted);
          font-size: 12px;
          font-weight: 500;
          margin: 8px 0;
        }
        .login-divider::before,
        .login-divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: var(--border);
        }
        .login-bg {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px 16px;
          background: var(--canvas);
          position: relative;
          overflow: hidden;
        }
        /* Subtle radial glow behind the card */
        .login-bg::before {
          content: '';
          position: absolute;
          top: 30%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 600px;
          height: 600px;
          background: radial-gradient(ellipse at center, var(--brand-glow) 0%, transparent 65%);
          pointer-events: none;
          z-index: 0;
        }
        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid currentColor;
          border-top-color: transparent;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          flex-shrink: 0;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="login-bg">
        <div style={{ position: "relative", zIndex: 1, width: "100%", display: "flex", justifyContent: "center" }}>
          <div className="login-card">

            {/* ── Brand Header ──────────────────────────────── */}
            <div style={{ textAlign: "center", marginBottom: 36 }}>
              {/* Icon mark */}
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: "linear-gradient(135deg, var(--brand) 0%, #3B82F6 50%, var(--found) 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 6px 24px var(--brand-glow)",
                  margin: "0 auto 18px",
                }}
              >
                <Sparkles style={{ width: 26, height: 26, color: "#fff" }} />
              </div>

              {/* Wordmark */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 6 }}>
                <span
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontWeight: 800,
                    fontSize: 26,
                    color: "var(--ink)",
                    letterSpacing: "-0.04em",
                    lineHeight: 1,
                  }}
                >
                  BackToYou
                </span>
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 12,
                    fontWeight: 700,
                    padding: "3px 7px",
                    borderRadius: 7,
                    background: "linear-gradient(90deg, var(--brand), var(--found))",
                    color: "#fff",
                    letterSpacing: "0.04em",
                  }}
                >
                  AI
                </span>
              </div>

              <p style={{ fontSize: 14, color: "var(--muted)", margin: 0, lineHeight: "20px" }}>
                Because your stuff should find its way back to you.
              </p>
            </div>

            {/* ── Sign-in prompt ────────────────────────────── */}
            <div style={{ marginBottom: 24, textAlign: "center" }}>
              <h1
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 19,
                  fontWeight: 700,
                  color: "var(--ink)",
                  margin: "0 0 6px",
                  letterSpacing: "-0.02em",
                }}
              >
                Sign in to continue
              </h1>
              <p style={{ fontSize: 13, color: "var(--muted)", margin: 0 }}>
                Access the campus lost &amp; found portal
              </p>
            </div>

            {/* ── OAuth Buttons ─────────────────────────────── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <button
                id="btn-signin-google"
                className="oauth-btn"
                onClick={() => handleSignIn("google")}
                disabled={loadingProvider !== null}
                aria-label="Sign in with Google"
              >
                {loadingProvider === "google" ? (
                  <div className="spinner" />
                ) : (
                  <GoogleIcon />
                )}
                {loadingProvider === "google" ? "Signing in…" : "Continue with Google"}
              </button>

              <div className="login-divider">or</div>

              <button
                id="btn-signin-github"
                className="oauth-btn"
                onClick={() => handleSignIn("github")}
                disabled={loadingProvider !== null}
                aria-label="Sign in with GitHub"
              >
                {loadingProvider === "github" ? (
                  <div className="spinner" />
                ) : (
                  <Github style={{ width: 18, height: 18 }} />
                )}
                {loadingProvider === "github" ? "Signing in…" : "Continue with GitHub"}
              </button>
            </div>

            {/* ── Fine print ────────────────────────────────── */}
            <p
              style={{
                fontSize: 11,
                color: "var(--muted)",
                textAlign: "center",
                marginTop: 28,
                lineHeight: "16px",
              }}
            >
              By signing in you agree to use this portal responsibly.
              <br />
              Your information is only used for item recovery purposes.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
