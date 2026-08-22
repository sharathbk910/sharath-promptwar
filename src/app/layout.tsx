import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Smart Campus Lost & Found | AI-Powered Matching Portal",
  description:
    "Fast, intelligent campus lost and found with automated cross-matching, instant notifications, and proximity analysis.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 flex flex-col min-h-screen antialiased selection:bg-indigo-500 selection:text-white">
        <Navbar />
        <main className="flex-1 w-full">{children}</main>
        
        {/* Footer */}
        <footer className="border-t border-slate-800/80 bg-slate-950/80 py-8 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-400">Smart Campus Lost & Found</span>
              <span>•</span>
              <span>Algorithmic Matching Engine</span>
            </div>
            <p className="text-slate-500">
              Zero-setup SQLite + Next.js App Router • Instant cross-matching
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
