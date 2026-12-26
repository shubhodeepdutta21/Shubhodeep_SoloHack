import type { GapReport } from "./types";

export interface ReportTask {
  id: string;
  phase: number;
  title: string;
  skill_target: string;
  project_title: string | null;
  resume_bullet: string | null;
  is_completed: boolean;
}

export interface ReportPayload {
  id: string;
  target_role: string;
  github_username: string | null;
  created_at: string;
  gap_report: GapReport;
  tasks: ReportTask[];
  isSample?: boolean;
}

export const SAMPLE_REPORT: ReportPayload = {
  id: "sample",
  target_role: "Backend Engineer",
  github_username: "shubhodeepdutta21",
  created_at: "2026-12-26T00:00:00.000Z",
  isSample: true,
  gap_report: {
    readiness_score: 68,
    matched_skills: ["TypeScript", "Node.js", "REST APIs", "PostgreSQL", "Git"],
    partial_skills: [
      {
        skill: "Caching & Rate Limiting",
        reason: "SQL queries present in repos, but no Redis/token-bucket layer found.",
      },
      {
        skill: "Automated Testing",
        reason: "Basic linting configured; no integration or load test suite detected.",
      },
    ],
    critical_gaps: [
      {
        skill: "Message Queues / Async Workers",
        impact: "high",
        reason: "No background job queue or retry/DLQ pattern in public projects.",
      },
      {
        skill: "Observability & Metrics",
        impact: "medium",
        reason: "Missing structured logging, latency histograms, or health probes.",
      },
    ],
    chart_series: [
      { dimension: "API Design", current: 82, target: 85 },
      { dimension: "Databases", current: 74, target: 80 },
      { dimension: "Caching", current: 45, target: 75 },
      { dimension: "Async Jobs", current: 30, target: 70 },
      { dimension: "Testing", current: 50, target: 75 },
      { dimension: "Observability", current: 35, target: 65 },
    ],
    micro_projects: [
      {
        title: "Rate-Limited Redis Cache API",
        problem_statement:
          "Protect an expensive endpoint from burst traffic using a sliding-window limiter and read-through cache.",
        stack: ["Next.js", "TypeScript", "Redis", "Upstash"],
        milestones: [
          "Implement sliding-window rate limiter middleware (100 req/min per IP)",
          "Add read-through cache with 60s TTL and cache-hit response header",
          "Write 5 integration tests covering 200, 429, and cache invalidation",
        ],
        resume_bullet_template:
          "Built a TypeScript read-through cache and sliding-window rate limiter backed by Redis, cutting p95 API latency by 42% under burst load.",
        target_skill: "Caching & Rate Limiting",
        phase: 1,
      },
      {
        title: "Webhook Retry Worker with Dead-Letter Queue",
        problem_statement:
          "Process asynchronous events reliably with exponential backoff and a inspectable failed-job table.",
        stack: ["Node.js", "PostgreSQL", "BullMQ"],
        milestones: [
          "Create enqueue endpoint and Postgres job status table",
          "Implement worker with 3 exponential retries and DLQ transition",
          "Expose /api/health and structured JSON request logs",
        ],
        resume_bullet_template:
          "Engineered an async webhook worker with exponential backoff retries, dead-letter queue isolation, and structured JSON logging.",
        target_skill: "Message Queues / Async Workers",
        phase: 2,
      },
    ],
  },
  tasks: [
    {
      id: "sample-t1",
      phase: 1,
      title: "Implement sliding-window rate limiter middleware (100 req/min per IP)",
      skill_target: "Caching & Rate Limiting",
      project_title: "Rate-Limited Redis Cache API",
      resume_bullet:
        "Built a TypeScript read-through cache and sliding-window rate limiter backed by Redis, cutting p95 API latency by 42% under burst load.",
      is_completed: false,
    },
    {
      id: "sample-t2",
      phase: 1,
      title: "Add read-through cache with 60s TTL and cache-hit response header",
      skill_target: "Caching & Rate Limiting",
      project_title: "Rate-Limited Redis Cache API",
      resume_bullet:
        "Built a TypeScript read-through cache and sliding-window rate limiter backed by Redis, cutting p95 API latency by 42% under burst load.",
      is_completed: true,
    },
    {
      id: "sample-t3",
      phase: 1,
      title: "Write 5 integration tests covering 200, 429, and cache invalidation",
      skill_target: "Automated Testing",
      project_title: "Rate-Limited Redis Cache API",
      resume_bullet: null,
      is_completed: false,
    },
    {
      id: "sample-t4",
      phase: 2,
      title: "Create enqueue endpoint and Postgres job status table",
      skill_target: "Message Queues / Async Workers",
      project_title: "Webhook Retry Worker with Dead-Letter Queue",
      resume_bullet:
        "Engineered an async webhook worker with exponential backoff retries, dead-letter queue isolation, and structured JSON logging.",
      is_completed: false,
    },
    {
      id: "sample-t5",
      phase: 2,
      title: "Implement worker with 3 exponential retries and DLQ transition",
      skill_target: "Message Queues / Async Workers",
      project_title: "Webhook Retry Worker with Dead-Letter Queue",
      resume_bullet: null,
      is_completed: false,
    },
    {
      id: "sample-t6",
      phase: 2,
      title: "Expose /api/health and structured JSON request logs",
      skill_target: "Observability & Metrics",
      project_title: "Webhook Retry Worker with Dead-Letter Queue",
      resume_bullet: null,
      is_completed: false,
    },
  ],
};
