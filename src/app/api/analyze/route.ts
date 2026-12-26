import { NextResponse } from "next/server";
import { extractResumeText, fetchGitHubSignals } from "@/lib/ingest";
import { runSkillGapPipeline } from "@/lib/pipeline";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const targetRole = String(form.get("targetRole") || "Backend Engineer");
    const githubUsername = String(form.get("githubUsername") || "");
    const jdText = String(form.get("jdText") || "");
    const resumeEntry = form.get("resume");
    const resumeFile = resumeEntry instanceof File && resumeEntry.size > 0 ? resumeEntry : null;

    const [resumeText, githubSignals] = await Promise.all([
      extractResumeText(resumeFile),
      fetchGitHubSignals(githubUsername),
    ]);

    const { extracted, gapReport } = await runSkillGapPipeline({
      targetRole,
      jdText,
      resumeText,
      github: githubSignals,
    });

    const sessionId = req.headers.get("x-session-id") || "solo-demo-session";

    const { data: analysis, error: insertError } = await supabase
      .from("analyses")
      .insert({
        session_id: sessionId,
        target_role: targetRole,
        github_username: githubSignals.username,
        raw_resume_summary: {
          char_count: resumeText.length,
          extracted_skills: extracted,
        },
        github_signals: githubSignals,
        gap_report: gapReport,
      })
      .select("id")
      .single();

    if (insertError || !analysis) {
      return NextResponse.json(
        { error: insertError?.message || "Failed to save analysis" },
        { status: 500 }
      );
    }

    const tasks = (gapReport.micro_projects || []).flatMap((project, idx) => {
      const phase = project.phase || idx + 1;
      const milestones = project.milestones?.length
        ? project.milestones
        : [`Ship ${project.title}`];

      return milestones.map((milestone) => ({
        analysis_id: analysis.id,
        phase,
        title: milestone,
        skill_target: project.target_skill || targetRole,
        project_title: project.title,
        resume_bullet: project.resume_bullet_template || "",
        is_completed: false,
      }));
    });

    if (tasks.length > 0) {
      const { error: taskError } = await supabase.from("roadmap_tasks").insert(tasks);
      if (taskError) {
        return NextResponse.json({ error: taskError.message }, { status: 500 });
      }
    }

    return NextResponse.json({ id: analysis.id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Pipeline failed" },
      { status: 500 }
    );
  }
}
