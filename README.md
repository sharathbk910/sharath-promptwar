# 🎓 Smart Campus Lost & Found

An intelligent, full-stack campus Lost & Found web application with automated cross-matching, similarity scoring, and proximity analysis.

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

- **Automated Algorithmic Matching (`scoreMatch`)**:
  - **Text Similarity (Weight 0.5)**: Tokenizes `title + description + category` into word sets (excluding common stop words) and computes the **Jaccard similarity** ($|A \cap B| / |A \cup B|$).
  - **Location Proximity (Weight 0.2)**: Substring detection + normalized **Levenshtein distance ratio** to match campus locations (e.g. *"Main Library 2nd Floor"* vs *"Main Library Study Area"*).
  - **Category Match (Weight 0.1)**: Exact case-insensitive category match ($1.0$ if equal, else $0.0$).
  - **Time Proximity (Weight 0.2)**: Scores $1.0$ if reports occurred within 24 hours of each other, linearly decaying to $0.0$ at 14 days (336 hours) apart.
  - **Overall Confidence Score (0–100%)**: Color-coded confidence bar (<40% Red, 40–70% Yellow, >70% Green).
  - **Dynamic Natural Explanation**: Plain-language sentence derived from scoring variables (e.g. *"Both mention 'black', 'jansport', 'backpack'. Same category (Bags). Reported at the same location within 3 hours."*).
- **Match Management**:
  - One-click **"Confirm Match"**: Marks the match as confirmed and updates both reports' statuses to `"matched"`.
  - One-click **"Not a Match"**: Rejects/dismisses the match suggestion.
- **Search & Filters**:
  - Real-time search across titles, descriptions, and locations.
  - Filter by report type (*All*, *Lost*, *Found*), category, and date range.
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
| **Styling** | Tailwind CSS | Modern dark glassmorphic design system |
| **Icons** | Lucide React | Modern, lightweight UI icons |
| **AI / Matching** | Pure TypeScript | Standalone, deterministic algorithmic engine |

---

## 📂 Project Structure

```
.
├── prisma/
│   ├── schema.prisma           # Prisma models (Report, Match)
│   └── seed.ts                 # Database seed script (8 sample reports + 3 pairs)
├── public/
│   └── uploads/                # Local photo storage
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── reports/
│   │   │   │   ├── route.ts              # GET (list/filter), POST (create report & photo)
│   │   │   │   └── [id]/
│   │   │   │       ├── route.ts          # GET single report
│   │   │   │       └── matches/
│   │   │   │           └── route.ts      # GET top 5 ranked matches & upsert
│   │   │   └── matches/
│   │   │       └── [id]/
│   │   │           ├── confirm/route.ts  # POST confirm match & update statuses
│   │   │           └── reject/route.ts   # POST reject match
│   │   ├── report/
│   │   │   ├── new/page.tsx              # Submission form with photo preview
│   │   │   └── [id]/page.tsx             # Detail view & AI match matrix
│   │   ├── globals.css                   # Tailwind and glassmorphism styling
│   │   ├── layout.tsx                    # Root layout with header and footer
│   │   └── page.tsx                      # Landing page + live search & filters
│   ├── components/
│   │   ├── Navbar.tsx                    # Header navigation bar
│   │   ├── ReportCard.tsx                # Item card with badges and relative time
│   │   └── ConfidenceMeter.tsx           # Color-coded confidence score meter
│   └── lib/
│       ├── matching.ts                   # scoreMatch() pure algorithm & explanations
│       ├── matching.test.ts              # Standalone sanity test runner
│       └── prisma.ts                     # Prisma client singleton
├── package.json
├── tsconfig.json
└── tailwind.config.ts
```

---

## 📡 API Endpoints

### 1. Reports API
- `GET /api/reports`
  - Query parameters: `type` (`lost`|`found`|`all`), `category`, `q` (free-text search), `dateFrom`, `dateTo`, `status`
- `POST /api/reports`
  - Accepts `multipart/form-data` (with photo file) or `application/json`
  - Fields: `type`, `title`, `description`, `category`, `location`, `eventTime`, `reporterName`, `reporterContact`, `photo`
- `GET /api/reports/[id]`
  - Returns single report details

### 2. Matching Engine API
- `GET /api/reports/[id]/matches`
  - Computes `scoreMatch` against all open opposite-type reports in memory, ranks descending, upserts top 5 into the `Match` table, and returns matches with score breakdowns.

### 3. Match Actions
- `POST /api/matches/[id]/confirm`
  - Updates match status to `confirmed` and both associated reports' statuses to `matched`.
- `POST /api/matches/[id]/reject`
  - Updates match status to `rejected`.

---

## 🧪 Seed Data (Included Out of the Box)

When running `npx prisma migrate dev`, Prisma executes `prisma/seed.ts` inserting 8 sample reports containing **3 pre-aligned matching pairs**:

1. **Pair 1 (Bags)**:
   - *Lost*: Black Jansport Backpack (Main Library 2nd Floor)
   - *Found*: Black Jansport Bag with Notebook (Main Library 2nd Floor Study Area)
2. **Pair 2 (Electronics)**:
   - *Lost*: Silver MacBook Air 13-inch (Science Center Room 101)
   - *Found*: Apple MacBook Air in Sleeve (Science Center Lecture Hall 101)
3. **Pair 3 (Personal Items)**:
   - *Lost*: Blue Hydro Flask 32oz (Campus Recreation Gym)
   - *Found*: Blue Hydro Flask Bottle (Campus Recreation Center Gym)
4. **Additional Items**:
   - Set of Dorm Keys on Red Campus Lanyard
   - Black Ray-Ban Wayfarer Sunglasses

---

## 💡 Assumptions & Design Decisions

1. **No External AI APIs Required**: The matching engine is 100% pure TypeScript utilizing Jaccard text similarity, Levenshtein distance, category matching, and time decay. An optional feature flag `USE_LLM_EXPLANATION="false"` is included for future AI expansion, but defaults to false for zero dependencies.
2. **Photo Storage**: Photos uploaded via `/report/new` are saved directly to `./public/uploads` with timestamp-prefixed filenames, and served via standard Next.js static asset routing.
3. **Contact & Authentication**: In accordance with the prompt constraints, reports store direct contact text (`reporterName`, `reporterContact`) with no login wall, maximizing ease of reporting on campus.
4. **Unique Match Records**: Matches are indexed uniquely on `[lostReportId, foundReportId]` so repeated visits or recalculations cleanly update confidence scores without generating duplicate records.
