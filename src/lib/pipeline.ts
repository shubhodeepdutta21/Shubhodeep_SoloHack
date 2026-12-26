import { GoogleGenAI, Type } from "@google/genai";
import type { GapReport, SkillEvidence } from "./types";
import type { GitHubSignals } from "./ingest";

const MODEL = "gemini-2.5-flash";

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY in environment.");
  }
  return new GoogleGenAI({ apiKey });
}

export async function runSkillGapPipeline(input: {
  targetRole: string;
  jdText: string;
  resumeText: string;
  github: GitHubSignals;
}): Promise<{ extracted: SkillEvidence[]; gapReport: GapReport }> {
  const ai = getClient();

  const extractRes = await ai.models.generateContent({
    model: MODEL,
    contents: [
      "Extract normalized technical skills and confidence (1-5) from this candidate.",
      `Target Role: ${input.targetRole}`,
      `Resume Text: ${input.resumeText || "Not provided"}`,
      `GitHub Signals: ${JSON.stringify(input.github)}`,
    ].join("\n"),
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            skill: { type: Type.STRING },
            category: { type: Type.STRING },
            evidence_source: { type: Type.STRING },
            confidence_level: { type: Type.INTEGER },
          },
          required: ["skill", "category", "evidence_source", "confidence_level"],
        },
      },
    },
  });

  const extracted: SkillEvidence[] = JSON.parse(extractRes.text || "[]");

  const reportRes = await ai.models.generateContent({
    model: MODEL,
    contents: [
      `Compare extracted skills against target role "${input.targetRole}".`,
      `JD Notes: ${input.jdText || "Standard industry baseline"}`,
      `Extracted Skills: ${JSON.stringify(extracted)}`,
      "Return readiness_score (0-100), matched_skills, partial_skills ({skill, reason}), critical_gaps ({skill, impact, reason}), chart_series (4-6 dimensions with current & target 0-100), and 2-3 micro_projects (title, problem_statement, stack, milestones, resume_bullet_template, target_skill, phase).",
    ].join("\n"),
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          readiness_score: { type: Type.INTEGER },
          matched_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
          partial_skills: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skill: { type: Type.STRING },
                reason: { type: Type.STRING },
              },
              required: ["skill", "reason"],
            },
          },
          critical_gaps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skill: { type: Type.STRING },
                impact: { type: Type.STRING },
                reason: { type: Type.STRING },
              },
              required: ["skill", "impact", "reason"],
            },
          },
          chart_series: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                dimension: { type: Type.STRING },
                current: { type: Type.INTEGER },
                target: { type: Type.INTEGER },
              },
              required: ["dimension", "current", "target"],
            },
          },
          micro_projects: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                problem_statement: { type: Type.STRING },
                stack: { type: Type.ARRAY, items: { type: Type.STRING } },
                milestones: { type: Type.ARRAY, items: { type: Type.STRING } },
                resume_bullet_template: { type: Type.STRING },
                target_skill: { type: Type.STRING },
                phase: { type: Type.INTEGER },
              },
              required: [
                "title",
                "problem_statement",
                "stack",
                "milestones",
                "resume_bullet_template",
                "target_skill",
                "phase",
              ],
            },
          },
        },
        required: [
          "readiness_score",
          "matched_skills",
          "partial_skills",
          "critical_gaps",
          "chart_series",
          "micro_projects",
        ],
      },
    },
  });

  const gapReport: GapReport = JSON.parse(reportRes.text || "{}");
  return { extracted, gapReport };
}
