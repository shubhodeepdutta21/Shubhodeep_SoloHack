"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Check, Copy, ArrowLeft } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { ReportPayload, ReportTask } from "@/lib/sample";

export default function ReportView({ initial }: { initial: ReportPayload }) {
  const [tasks, setTasks] = useState<ReportTask[]>(initial.tasks);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  const { gap_report: report } = initial;
  const completedCount = tasks.filter((t) => t.is_completed).length;

  async function toggleTask(task: ReportTask) {
    const next = !task.is_completed;
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, is_completed: next } : t))
    );

    if (!initial.isSample) {
      await supabase
        .from("roadmap_tasks")
        .update({ is_completed: next })
        .eq("id", task.id);
    }
  }

  async function copyText(text: string, id: string) {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  async function copyShareUrl() {
    await navigator.clipboard.writeText(window.location.href);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 1500);
  }

  return (
    <main className="min-h-screen px-6 py-10">
      <div className="mx-auto max-w-5xl border-t border-b border-[var(--rule-hairline)] py-8">
        {/* Header Strip */}
        <header className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b border-[var(--rule-hairline)] pb-6">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              New Intake
            </Link>
            <h1 className="mt-2 text-2xl font-medium tracking-tight">
              {initial.target_role}
            </h1>
            <p className="mt-1 font-mono text-xs text-[var(--ink-muted)]">
              {initial.isSample ? "Sample Dossier · " : ""}
              {initial.github_username ? `github.com/${initial.github_username}` : "No GitHub handle"}
              {" · "}
              {completedCount}/{tasks.length} milestones complete
            </p>
          </div>

          <div className="flex items-end gap-6">
            <div className="text-right">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Readiness
              </p>
              <p className="font-mono text-4xl font-medium tabular-nums">
                {report.readiness_score}
                <span className="text-base text-[var(--ink-muted)]">/100</span>
              </p>
            </div>
            <button
              type="button"
              onClick={copyShareUrl}
              className="inline-flex items-center gap-1.5 border border-[var(--rule-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs hover:border-[var(--ink-primary)]"
            >
              {shareCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {shareCopied ? "Copied Link" : "Copy URL"}
            </button>
          </div>
        </header>

        {/* Main 2-Column Ledger */}
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left Column: Chart + Skill Breakdown */}
          <section className="space-y-8 lg:col-span-5">
            <div>
              <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                01 / Competency vs. Target
              </h2>
              <div className="mt-3 h-64 border border-[var(--rule-hairline)] bg-[var(--bg-surface)] p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={report.chart_series}
                    layout="vertical"
                    margin={{ top: 4, right: 12, left: 16, bottom: 4 }}
                  >
                    <CartesianGrid stroke="#DCDAD3" strokeDasharray="2 2" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: "#5C5B56" }} />
                    <YAxis
                      type="category"
                      dataKey="dimension"
                      width={86}
                      tick={{ fontSize: 11, fill: "#141413" }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FCFBF8",
                        border: "1px solid #DCDAD3",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="current" name="Current" fill="#1D4ED8" barSize={8} />
                    <Bar dataKey="target" name="Target" fill="#C7C4BA" barSize={8} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-5">
              <div className="border-t border-[var(--rule-hairline)] pt-4">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                  Matched ({report.matched_skills.length})
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {report.matched_skills.map((skill) => (
                    <span
                      key={skill}
                      className="border border-[var(--rule-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-[var(--rule-hairline)] pt-4">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                  Partial ({report.partial_skills.length})
                </h3>
                <ul className="mt-2 space-y-2">
                  {report.partial_skills.map((item) => (
                    <li
                      key={item.skill}
                      className="border-l-2 border-amber-700/60 bg-[var(--bg-surface)] px-3 py-2 text-xs"
                    >
                      <span className="font-medium">{item.skill}</span>
                      <p className="mt-0.5 text-[var(--ink-muted)]">{item.reason}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-[var(--rule-hairline)] pt-4">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                  Critical Gaps ({report.critical_gaps.length})
                </h3>
                <ul className="mt-2 space-y-2">
                  {report.critical_gaps.map((item) => (
                    <li
                      key={item.skill}
                      className="border-l-2 border-red-800/70 bg-[var(--bg-surface)] px-3 py-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium">{item.skill}</span>
                        <span className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                          {item.impact}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[var(--ink-muted)]">{item.reason}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Right Column: Micro-Projects & Checkable Tasks */}
          <section className="space-y-6 lg:col-span-7">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
              02 / Weekend Micro-Projects &amp; Milestones
            </h2>

            {report.micro_projects.map((project, idx) => {
              const projectTasks = tasks.filter((t) => t.project_title === project.title);
              const bulletId = `bullet-${idx}`;

              return (
                <article
                  key={project.title}
                  className="border border-[var(--rule-hairline)] bg-[var(--bg-surface)] p-5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--rule-hairline)] pb-3">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                        Phase {project.phase} · {project.target_skill}
                      </p>
                      <h3 className="mt-1 text-base font-medium">{project.title}</h3>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                      {project.stack.join(" · ")}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-[var(--ink-muted)]">
                    {project.problem_statement}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-[var(--rule-hairline)] pt-3">
                    {projectTasks.map((task) => (
                      <li key={task.id} className="flex items-start gap-2.5 text-sm">
                        <input
                          type="checkbox"
                          checked={task.is_completed}
                          onChange={() => toggleTask(task)}
                          className="mt-1 h-3.5 w-3.5 accent-[#1D4ED8]"
                        />
                        <span
                          className={
                            task.is_completed
                              ? "text-[var(--ink-muted)] line-through"
                              : "text-[var(--ink-primary)]"
                          }
                        >
                          {task.title}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--rule-hairline)] pt-3">
                    <p className="text-xs text-[var(--ink-muted)] italic">
                      &ldquo;{project.resume_bullet_template}&rdquo;
                    </p>
                    <button
                      type="button"
                      onClick={() => copyText(project.resume_bullet_template, bulletId)}
                      className="shrink-0 inline-flex items-center gap-1 border border-[var(--rule-hairline)] px-2.5 py-1.5 font-mono text-[11px] hover:border-[var(--ink-primary)]"
                    >
                      {copiedId === bulletId ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedId === bulletId ? "Copied" : "Copy Bullet"}
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        </div>
      </div>
    </main>
  );
}
