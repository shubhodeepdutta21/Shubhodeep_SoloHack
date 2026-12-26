"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { RolePreset } from "@/lib/types";

const PRESETS: RolePreset[] = [
  "Backend Engineer",
  "Full-Stack Engineer",
  "AI / ML Engineer",
  "Frontend Engineer",
];

const SAMPLE_REPORT_ID = "sample";

export default function HomePage() {
  const router = useRouter();
  const [targetRole, setTargetRole] = useState<RolePreset>("Backend Engineer");
  const [githubUsername, setGithubUsername] = useState("");
  const [jdText, setJdText] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus("Parsing inputs...");

    try {
      const form = new FormData();
      form.append("targetRole", targetRole);
      form.append("githubUsername", githubUsername.trim());
      form.append("jdText", jdText.trim());
      if (resumeFile) form.append("resume", resumeFile);

      const res = await fetch("/api/analyze", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      router.push(`/report/${data.id}`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Unexpected error");
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen px-6 py-12">
      <div className="mx-auto max-w-3xl border-t border-b border-[var(--rule-hairline)] py-8">
        <header className="mb-8 flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--rule-hairline)] pb-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--ink-muted)]">
              SoloHack 2026 · Day 01 Intake
            </p>
            <h1 className="mt-1 text-2xl font-medium tracking-tight">
              Skill-Gap Ledger
            </h1>
          </div>
          <button
            type="button"
            onClick={() => router.push(`/report/${SAMPLE_REPORT_ID}`)}
            className="border border-[var(--rule-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs hover:border-[var(--ink-primary)]"
          >
            Try Sample Profile →
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
              01 / Target Role Preset
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRESETS.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setTargetRole(role)}
                  className={`border px-3 py-1.5 text-sm ${
                    targetRole === role
                      ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#F7F6F2]"
                      : "border-[var(--rule-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                02 / Resume PDF
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)}
                className="mt-2 block w-full border border-[var(--rule-hairline)] bg-[var(--bg-surface)] p-2 text-sm file:mr-3 file:border-0 file:bg-[var(--ink-primary)] file:px-2.5 file:py-1 file:font-mono file:text-xs file:text-[#F7F6F2]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                03 / GitHub Username (Public)
              </label>
              <input
                type="text"
                value={githubUsername}
                onChange={(e) => setGithubUsername(e.target.value)}
                placeholder="e.g. torvalds"
                className="mt-2 w-full border border-[var(--rule-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm outline-none focus:border-[var(--ink-primary)]"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
              04 / Job Description Notes (Optional)
            </label>
            <textarea
              rows={5}
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste key requirements, stack expectations, or leave blank to use role baseline."
              className="mt-2 w-full border border-[var(--rule-hairline)] bg-[var(--bg-surface)] p-3 text-sm outline-none focus:border-[var(--ink-primary)]"
            />
          </div>

          <div className="flex items-center justify-between border-t border-[var(--rule-hairline)] pt-5">
            <span className="font-mono text-xs text-[var(--ink-muted)]">
              {status ?? "Target ingestion: < 10s · Output: structured gap + projects"}
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="bg-[var(--accent-cobalt)] px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-white disabled:opacity-50"
            >
              {submitting ? "Compiling..." : "Compile Gap Report"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
