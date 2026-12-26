import { Suspense } from "react";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { SAMPLE_REPORT, type ReportPayload } from "@/lib/sample";
import ReportView from "@/components/ReportView";

async function ReportContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (id === "sample") {
    return <ReportView initial={SAMPLE_REPORT} />;
  }

  const [{ data: analysis, error: analysisError }, { data: tasks }] =
    await Promise.all([
      supabase
        .from("analyses")
        .select("id, target_role, github_username, created_at, gap_report")
        .eq("id", id)
        .single(),
      supabase
        .from("roadmap_tasks")
        .select("id, phase, title, skill_target, project_title, resume_bullet, is_completed")
        .eq("analysis_id", id)
        .order("phase", { ascending: true }),
    ]);

  if (analysisError || !analysis) {
    notFound();
  }

  const payload: ReportPayload = {
    id: analysis.id,
    target_role: analysis.target_role,
    github_username: analysis.github_username,
    created_at: analysis.created_at,
    gap_report: analysis.gap_report,
    tasks: tasks ?? [],
  };

  return <ReportView initial={payload} />;
}

export default function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen px-6 py-12 font-mono text-xs text-[var(--ink-muted)]">
          Loading dossier...
        </main>
      }
    >
      <ReportContent params={params} />
    </Suspense>
  );
}