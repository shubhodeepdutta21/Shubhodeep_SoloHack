# Skill-Gap Ledger — SoloHack 2026 Report

## 1. Problem & Solution
Candidates targeting technical roles rarely know which specific skill gaps block them until after rejections. **Skill-Gap Ledger** ingests real user evidence (a resume PDF, public GitHub profile signals, and a target role or job description) and compiles a structured readiness report: matched/partial/missing skills, a visual gap chart, and buildable weekend micro-projects with copyable resume bullet templates.

## 2. Core Design Choices
- **Editorial, Anti-Bloat UI:** Built on a warm-paper canvas (`#F7F6F2`), ink typography (`#141413`), and `1px` hairline dividers (`#DCDAD3`) with zero login walls—judges can evaluate everything in one click via **Try Sample Profile**.
- **Searchable 30-Role Market Picker:** Alongside 4 core presets (`Backend Engineer`, `Full-Stack Engineer`, `AI / ML Engineer`, `Frontend Engineer`), an inline expandable `RolePicker` lets users search 30 widely hired market roles by title, domain, or keyword.
- **3-Pass Structured AI Pipeline:** Instead of a single free-form prompt, the backend splits synthesis into typed JSON passes (Skill Extraction → Gap Diff → Micro-Project Generation) using Gemini (`gemini-3.5-flash-lite`) with Zod schemas.

## 3. Architecture & Stack
- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Recharts, Lucide React
- **Ingestion:** Parallel server-side `pdf-parse` (ESM) + public GitHub REST API
- **AI Pipeline:** `@google/genai` (`gemini-3.5-flash-lite`) with structured JSON outputs
- **Persistence:** Supabase Postgres (`analyses` and `roadmap_tasks` tables) with shareable `/report/[id]` routes
- **Hosting:** Vercel

## 4. Technical Fixes Applied
- **ESM `pdf-parse` handling:** Adjusted server-side import and parsing inside `src/lib/ingest.ts` for Next.js compatibility.
- **Next.js 16 Suspense boundary:** Wrapped dynamic client rendering on `/report/[id]` to pass production prerendering/build checks.
- **Model migration:** Updated from deprecated `gemini-2.5-flash` to `gemini-3.5-flash-lite` to resolve `404 NOT_FOUND` on newly provisioned API keys.

## 5. Known Limitations & Next Steps
- **Public GitHub rate limits:** Unauthenticated GitHub REST calls are subject to IP rate limits; adding optional GitHub OAuth or a server token would increase throughput.
- **MVP RLS policies:** Supabase policies are open for frictionless anonymous hackathon demoing and should be scoped to authenticated users post-event.
- **Free-tier Gemini limits:** Free-tier API keys are capped on requests per minute and should be upgraded before heavy public traffic.
