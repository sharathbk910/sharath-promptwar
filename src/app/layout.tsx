import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Smart Campus Lost & Found",
  description:
    "Report lost items or items you found around campus. Our system instantly checks for matches so you can get your belongings back.",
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
        <Navbar />

        <main style={{ flex: 1 }}>{children}</main>

        <footer
          style={{
            borderTop: "1px solid var(--border)",
            background: "var(--surface)",
            padding: "24px 0",
            transition: "background-color 0.25s ease, border-color 0.25s ease",
          }}
        >
          <div
            className="mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3"
            style={{ maxWidth: 1200 }}
          >
            <div
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 600,
                fontSize: 13,
                color: "var(--ink)",
              }}
            >
              Smart Campus Lost &amp; Found
            </div>
            <p
              style={{ fontSize: 12, color: "var(--muted)", fontWeight: 400 }}
            >
              Helping students and campus staff recover lost belongings quickly.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
