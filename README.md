# 🎓 BackToYou AI — Smart Campus Lost & Found

> **Because your stuff should find its way back to you.**

An intelligent, full-stack campus Lost & Found web application with automated cross-matching, AI similarity scoring, and proximity analysis.

Built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, and **SQLite**.

---

## 🚀 Quick Start (3 Exact Commands)

Run these three commands to install dependencies, initialize the database with migrations & seed data, and launch the dev server:

```bash
npm install
npx prisma migrate dev
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ✨ Features

- **AI-Powered Matching Engine (`scoreMatch`)**:
  - **Text Similarity (Weight 0.5)**: Tokenizes `title + description + category` into word sets (excluding common stop words) and computes semantic keyword intersection.
  - **Location Proximity (Weight 0.2)**: Substring detection + normalized **Levenshtein distance ratio** to match campus locations (e.g. *"Main Library 2nd Floor"* vs *"Main Library Study Area"*).
  - **Category Match (Weight 0.1)**: Exact case-insensitive category match ($1.0$ if equal, else $0.0$).
  - **Time Proximity (Weight 0.2)**: Scores $1.0$ if reports occurred within 24 hours of each other, linearly decaying to $0.0$ at 14 days (336 hours) apart.
  - **Overall AI Match Score (0–100%)**: Color-coded radial confidence arc gauge with dynamic theme gradients.
  - **Dynamic Natural Explanation**: Plain-language sentence derived from scoring variables (e.g. *"Both mention 'black', 'jansport', 'backpack'. Same category (Bags). Reported at the same location within 3 hours."*).
- **Match Management & Owner Notification**:
  - **"Confirm & Notify"**: Marks the match as confirmed, updates both reports' statuses to `"matched"`, and dispatches an instant recovery alert to the lost person's contact number/email.
  - **"Not a Match"**: Rejects/dismisses the match suggestion.
  - **Recovery Alert Center**: Real-time notification inbox in the navigation bar showing item-found alerts.
- **Search & Filters**:
  - Real-time search across titles, descriptions, and locations.
  - Filter by report type (*All*, *Lost*, *Found*), category, and date range.
- **Light & Dark Theme Switcher**:
  - Instant theme switching with persistent storage and system theme detection.
- **Rich Media & Local Photos**:
  - Local photo uploads saved directly to `/public/uploads` with preview support.
  - Graceful fallback icons and visual placeholders if no photo is attached.

---

## 🛠️ Architecture & Technology Stack

| Layer | Technology | Details |
|---|---|---|
| **Framework** | Next.js 14 (App Router) | Unified frontend & backend API routes |
| **Language** | TypeScript | Strictly typed data structures & matching logic |
| **Database** | SQLite via Prisma ORM | Zero-config, file-based (`prisma/dev.db`) |
| **Styling** | Tailwind CSS + Custom Tokens | Modern light & dark theme design system |
| **Icons** | Lucide React | Modern, lightweight UI icons |
| **AI / Matching** | Pure TypeScript | Standalone, deterministic algorithmic engine |
