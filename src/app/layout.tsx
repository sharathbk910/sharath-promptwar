import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { AuthProvider } from "@/components/AuthProvider";

export const metadata: Metadata = {
  title: "BackToYou AI | Campus Lost & Found",
  description:
    "BackToYou AI — Because your stuff should find its way back to you. Instant AI-powered matching connecting lost belongings with their rightful owners across campus.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Preconnect for Google Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />

        {/* Prevent flash of light theme if dark mode is active */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const storedTheme = localStorage.getItem('theme');
                const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                if (storedTheme === 'dark' || (!storedTheme && systemDark)) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body
        style={{
          background: "var(--canvas)",
          color: "var(--ink)",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <AuthProvider>
          <Navbar />

          <main style={{ flex: 1 }}>{children}</main>

          {/* ── Minimalist Brand Footer ──────────────────────────── */}
          <footer
            style={{
              borderTop: "1px solid var(--border)",
              background: "var(--surface)",
              padding: "32px 0 28px",
              transition: "background-color 0.25s ease, border-color 0.25s ease",
            }}
          >
            <div
              className="mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left"
              style={{ maxWidth: 1200 }}
            >
              <div>
                <div className="flex items-center justify-center md:justify-start gap-2">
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
                <p
                  style={{ fontSize: 12, color: "var(--muted)", fontWeight: 400, marginTop: 4, margin: "4px 0 0" }}
                >
                  Because your stuff should find its way back to you.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold" style={{ color: "var(--muted)" }}>
                <a
                  href="#top"
                  className="hover:text-[var(--brand)] transition-colors"
                  style={{ textDecoration: "none", color: "inherit" }}
                >
                  ↑ Back to top
                </a>
                <span>·</span>
                <span>Campus Recovery Portal</span>
              </div>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
