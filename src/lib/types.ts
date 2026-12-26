export type RolePreset =
  | "Backend Engineer"
  | "Full-Stack Engineer"
  | "AI / ML Engineer"
  | "Frontend Engineer";

export interface SkillEvidence {
  skill: string;
  category: string;
  evidence_source: "resume" | "github" | "both";
  confidence_level: 1 | 2 | 3 | 4 | 5;
}

export interface MicroProject {
  title: string;
  problem_statement: string;
  stack: string[];
  milestones: string[];
  resume_bullet_template: string;
  target_skill: string;
  phase: number;
}

export interface GapReport {
  readiness_score: number;
  matched_skills: string[];
  partial_skills: { skill: string; reason: string }[];
  critical_gaps: { skill: string; impact: "high" | "medium"; reason: string }[];
  chart_series: { dimension: string; current: number; target: number }[];
  micro_projects: MicroProject[];
}
