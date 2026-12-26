# Skill-Gap Ledger — SoloHack 2026 Report

## Problem & Solution
Candidates rarely know which concrete skills block them from a target role until after rejections. Skill-Gap Ledger ingests a resume PDF, public GitHub signals, and target JD to output a readiness score, skill gap breakdown, and buildable weekend micro-projects.

## Architecture
- Frontend: Next.js App Router, Tailwind CSS, Recharts (editorial hairline UI)
- Ingestion: `pdf-parse` + GitHub REST API (parallel)
- Pipeline: 3-pass Gemini structured JSON (Extract → Diff → Micro-Projects)
- Persistence: Supabase Postgres (`analyses`, `roadmap_tasks`)

## Daily Log
- Day 1 (2026-12-26): Scaffold, Supabase schema, editorial intake UI, initial commit.
 Built /report/[id] dashboard, sample fixture, Recharts comparison chart, and task checkboxes.
