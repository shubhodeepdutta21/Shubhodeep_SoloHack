# Skill-Gap Ledger

A minimalist career skill-gap analyzer built for SoloHack 2026.

## Stack
- Next.js (App Router), TypeScript, Tailwind CSS, Recharts
- @google/genai (gemini-3.5-flash-lite), zod, pdf-parse
- Supabase Postgres (analyses, roadmap_tasks)
- Vercel

## Setup
1. Run `npm install`
2. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `GEMINI_API_KEY` to `.env.local`
3. Run `npm run dev`

See `docs/REPORT.md` for architecture, fixes, and known limitations.
