# PlanKaro

**PlanKaro** is a mobile-first, offline-ready personal planner Progressive Web App (PWA) designed for iPhone (no Mac required!) and paired with **Supabase + Telegram Bot** follow-up reminders.

Built for keeping everything in one place:
- **Aaj (Today)** — Overdue, today, and upcoming items with one-tap **Done** (+ 5-second Undo toast) and **Snooze 10m**
- **Events & Functions** — Track upcoming events, venues, and **registrations** (links, fees in INR, registration pending/done toggle)
- **LinkedIn Posting Pipeline** — Track content from `Idea → Draft → Scheduled → Posted`
- **Routine** — Daily **Water tracker** (`+1 Glass`), **Workouts**, and **Medicines** (with dose & follow-up flag)
- **Reels & Ideas Inbox** — Forward Instagram Reel links, notes, or ideas to your Telegram bot (or paste them directly) and schedule them later with *"Kab karna hai?"*
- **Telegram Follow-Up Bot** — Edge Functions send reminders with tappable **Done / Snooze 10m / Skip** buttons and follow up every 10 minutes (max 3x) while respecting your sleep hours
- **Local-First & Safe** — Works completely offline in the browser with JSON Export/Import backup

---

## Quick Start (Local Development)

Requires Node.js 18+ (on Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm.ps1`).

```bash
npm.cmd install
npm.cmd run dev
```

Run tests and production build:

```bash
npm.cmd test
npm.cmd run build
```

---

## Install on iPhone 14 (No Mac Needed)

1. Deploy this repo to **Vercel** (or Netlify / Cloudflare Pages) for free.
2. Open the deployed URL in **Safari** on your iPhone 14.
3. Tap **Share → Add to Home Screen**.
4. Open **PlanKaro** from your Home Screen — it runs full-screen with dark/light mode and offline caching.

---

## Connecting Telegram Bot + Supabase (Optional Cloud Reminders)

1. **Create a Supabase project** (free tier) and run the SQL migration:
   - `supabase/migrations/001_init.sql`
   - Every table includes **Row Level Security (RLS)** so users only access their own data.
   - `completions` is append-only and idempotent to avoid sync conflicts.
2. **Create a Telegram Bot** via `@BotFather` and copy your bot token.
3. **Set Supabase Edge Function secrets**:
   ```bash
   supabase secrets set TELEGRAM_BOT_TOKEN=<your_bot_token>
   supabase secrets set CRON_SECRET=<random_secret>
   ```
4. **Deploy the Edge Functions**:
   - `supabase/functions/telegram-webhook/index.ts` — Handles Done/Snooze/Skip button taps & forwards Reel links/notes to your Inbox
   - `supabase/functions/send-reminders/index.ts` — Sends due reminders & follow-ups (respecting `sleep_start_hour` / `sleep_end_hour`)
5. **Register the Telegram webhook** pointing to your `telegram-webhook` Edge Function URL, then send `/start` to your bot to get your `chat_id` and save it in `bot_settings`.
6. **Schedule `send-reminders`** every 5 minutes using Supabase Cron (pg_cron) or GitHub Actions with the `x-cron-secret` header.

> **Important:** Never commit real API keys, bot tokens, or `service_role` keys to Git. Use `.env.example` as a reference for frontend variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).

---

## Project Structure

```text
├── public/
│   ├── icon.svg               # App icon
│   ├── manifest.json          # PWA manifest
│   └── sw.js                  # Offline caching service worker
├── src/
│   ├── components/
│   │   ├── BottomNav.tsx      # 5-tab mobile navigation
│   │   ├── ItemCard.tsx       # Reusable planner item card
│   │   ├── QuickAddSheet.tsx  # Fast modal with Hinglish quick chips
│   │   └── SettingsModal.tsx  # Theme, sleep hours, Telegram, JSON backup
│   ├── lib/
│   │   ├── meta.ts            # Type badges, emojis, LinkedIn stages
│   │   ├── schedule.ts        # Date/repeat/sleep-hour utilities
│   │   ├── schedule.test.ts   # Unit tests for scheduling logic
│   │   └── storage.ts         # Local storage persistence & JSON export
│   ├── types.ts               # Core TypeScript data models
│   ├── App.tsx                # Main planner app
│   └── main.tsx               # Entry point & SW registration
└── supabase/
    ├── migrations/
    │   └── 001_init.sql       # Schema + RLS policies + triggers
    └── functions/
        ├── send-reminders/    # Cron-driven Telegram follow-up sender
        └── telegram-webhook/  # Handles button taps & Reel captures
```

---

## Honest Safety Note

Telegram reminders are great for nudges and follow-ups, but like any messaging app they cannot override iOS Silent/Focus mode the way a native Clock alarm does. Keep your standard iPhone Clock alarm for critical medicines.

---

## Roadmap

- [x] **v1:** Offline-first PWA (`Aaj`, `Events & Registrations`, `LinkedIn Pipeline`, `Routine`, `Reels/Ideas Inbox`), JSON backup, unit tests, Supabase SQL + Telegram Edge Functions
- [ ] **v2:** Full two-way Supabase Auth + live sync in the PWA frontend
- [ ] **v3:** AI extraction Edge Function (Hinglish voice/text/screenshot → confirmed cards)
- [ ] **v4:** Money ledger & promises tracker (integer paise, partial payments)
