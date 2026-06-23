# RollerIntel

RollerIntel is a crowdsourcing analytics site for RollerCoin league power and mining reward estimation.

## Tech stack

- React + Vite + TypeScript
- Tailwind CSS
- i18next (zh-TW, en, es, pt, fr, de, ja, ko)
- Supabase PostgreSQL (required)

## Local development

1. Install dependencies

```bash
npm install
```

2. Configure environment variables

Copy `.env.example` to `.env` and fill in:

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_ADMIN_PASSWORD=
```

3. Run the dev server

```bash
npm run dev
```

## Supabase setup

Run the SQL files in `migrations/` in your Supabase SQL editor:

- `migrations/20260623_create_power_reports.sql`
- `migrations/20260623_alter_power_reports_overhaul.sql`
- `migrations/20260623_create_system_configs.sql`

## Admin panel

- URL: `/admin`
- After login: `/admin/panel`
- Main configs stored in `public.system_configs`
  - `withdraw_minimums` (used by Coins to Mine)
  - `tip_enabled` (show/hide Tip Me page)

## Deployment (Vercel)

1. Push this repo to GitHub
2. Import the project in Vercel
3. Set environment variables in Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_ADMIN_PASSWORD`
