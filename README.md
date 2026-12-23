[English](README.md) | [O'zbekcha](README.uz.md) | [Русский](README.ru.md)

# Intizom: Qurilishi

**Sabr, tartib va kunlik o‘sish tizimi** — a modern, multilingual (`UZ | RU | EN`), offline-first Progressive Web App (PWA) for building personal discipline through trading-chart analytics, a **Qazo** recovery engine, optional reminders with a gentle chime, Supabase cross-device sync, and a cinematic **Three.js 3D blooming tulip garden**.

> **© 2026 Siddiq Karimov — All Rights Reserved.** See [LICENSE](./LICENSE).  
> **Live App:** [intizom-qurilishi.vercel.app](https://intizom-qurilishi.vercel.app/) · **[Install as Desktop / Mobile App (PWA Guide)](INSTALL.md)**

---

## Features

- **Cinematic Dark Minimalist ("Sabr") Aesthetic** — deep obsidian background (`#050505`), warm amber/crimson/rose rim accents, glassmorphism cards, responsive desktop + mobile PWA layout.
- **Multilingual (`UZ | RU | EN`)** — instant header & Settings switcher covering all UI labels and motivational quotes (Uzbek default).
- **Daily Habits & Strict Discipline Engine**
  - Task CRUD (create, edit, delete) with optional daily target & per-task reminder time.
  - Daily check-in statuses: **Green (`+1`)**, **Yellow (`0`)**, **Red (`−1`)**.
  - **`2 Yellows = 1 Red`** automatic conversion engine tracked per task.
  - **Qazo (Debt / Recovery) Mode** triggered by **2 consecutive effective Reds** (direct or converted), requiring recovery of 1 or 2 missed sessions.
- **Trading-Style Analytics**
  - Overall Discipline Index & individual task growth charts (Recharts).
  - Switch between **Area/Line** and **OHLC Candlestick** modes across `7D / 14D / 30D / 90D`.
- **3D Tulip Garden & 10-Day Bloom Cycle**
  - Procedural **Three.js** tulip with veined petals, amber-rose rim lighting, floating particles, and interactive orbit/zoom.
  - **1 full tulip blooms every 10 disciplined days** (kept tulips remain softly blooming in the garden as new cycles begin).
  - Non-repeating **Shuffle Bag** motivational quote pool (`green`, `yellow`, `red`) opened explicitly via button or direct 3D tulip interaction.
- **Optional Reminders & Sound**
  - Browser `Notification` API (off by default) with per-day deduplication so reminders never spam.
  - Gentle two-note **Web Audio API chime** (no external MP3 files needed) + **in-app toast fallback** so reminders stay visible even under OS Do Not Disturb.
- **Offline-First + Supabase Auth & Cloud Sync**
  - Works 100% locally via `localStorage` when unconfigured or offline.
  - Seamless optional **Supabase** sync (Email/Password Auth, PostgreSQL + RLS, manual Sync Now, one-time local-to-cloud upload).
- **JSON Backup & Restore + PWA**
  - Full JSON export/import, Demo Data loader, and Start from 0 reset inside **Settings** (with custom confirmation modals).
  - Installable on Desktop, Android, and iOS (`manifest.json`, `sw.js`, `vercel.json`).

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4
- **Charts:** Recharts (Area & custom OHLC Candlestick renderer)
- **3D:** Three.js
- **Icons:** Lucide React
- **Backend / Sync (Optional):** Supabase (`@supabase/supabase-js`, PostgreSQL + Auth + RLS)
- **Hosting:** Vercel (SPA fallback + Service Worker cache headers via `vercel.json`)

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables (optional for offline-only mode):**
   Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
   VITE_STORAGE_DRIVER=local
   ```
   - Set `VITE_STORAGE_DRIVER=local` for pure `localStorage` offline mode.
   - Set `VITE_STORAGE_DRIVER=supabase` to enable cross-device sync when signed in.

3. **Start the dev server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   npm run preview
   ```

---

## Supabase Database Setup

1. Create a free project at [Supabase](https://supabase.com/).
2. Open **SQL Editor → New Query**.
3. Run the full script from [`supabase/schema.sql`](./supabase/schema.sql).
   - Creates `public.tasks`, `public.task_logs`, and `public.user_settings` with `user_id` foreign keys and automatic `updated_at` triggers.
   - Enables **Row Level Security (RLS)** on every table scoped to `auth.uid() = user_id`.
   - *(If upgrading an older Phase 2 database, run [`supabase/migration_phase3a_reminders.sql`](./supabase/migration_phase3a_reminders.sql) instead.)*
4. Enable **Email** provider under **Authentication → Providers**.
5. Put your Project URL and Publishable Key into `.env.local` (never commit `.env.local`!).

---

## Vercel Deployment

1. Push this repository to GitHub (make sure `.env.local` is ignored and NOT uploaded).
2. Import the repository in [Vercel](https://vercel.com/).
3. Framework preset: **Vite** (build command: `npm run build`, output directory: `dist`).
4. Add your **Environment Variables** in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_STORAGE_DRIVER` (`supabase` or `local`)
5. Deploy! `vercel.json` automatically handles SPA routing (`/(.*)` → `/index.html`) and keeps `/sw.js` fresh.

---

## Project Structure

```text
├── public/
│   ├── icons/                # App icons (any + maskable SVG)
│   ├── manifest.json         # PWA manifest
│   └── sw.js                 # Service Worker (offline cache + notification click)
├── src/
│   ├── components/           # UI, TradingChart, TulipGarden, Modals, SettingsView
│   ├── data/quotes.ts        # Localized Shuffle Bag quote pool (uz/ru/en)
│   ├── engine/               # Discipline rules, Qazo logic, 10-day tulip cycle
│   ├── hooks/                # useShuffleBag non-repeating quote hook
│   ├── i18n/translations.ts  # Full uz / ru / en dictionary
│   ├── lib/supabase.ts       # Safe singleton Supabase client initializer
│   ├── services/
│   │   ├── notifications.ts  # Browser Notification API + Web Audio chime
│   │   └── storage.ts        # LocalStorage + Supabase repositories
│   ├── types/                # TypeScript domain models
│   └── utils/date.ts         # Calendar date helpers
├── supabase/
│   ├── schema.sql            # Full PostgreSQL schema + RLS policies
│   └── migration_phase3a_reminders.sql
├── .env.example              # Safe template (no real keys)
├── LICENSE                   # All Rights Reserved — © 2026 Siddiq Karimov
└── vercel.json               # SPA fallback & SW cache headers
```

---

## License

All Rights Reserved — © 2026 **Siddiq Karimov**. See [`LICENSE`](./LICENSE).
