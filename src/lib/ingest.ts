import * as pdfParseModule from "pdf-parse";

export interface GitHubSignals {
  username: string | null;
  public_repos: number;
  languages: Record<string, number>;
  top_repos: {
    name: string;
    description: string | null;
    language: string | null;
    stars: number;
  }[];
  error?: string;
}

export async function extractResumeText(file: File | null): Promise<string> {
  if (!file) return "";
  const buffer = Buffer.from(await file.arrayBuffer());
  const parse =
    typeof pdfParseModule === "function"
      ? (pdfParseModule as (buf: Buffer) => Promise<{ text: string }>)
      : ((pdfParseModule as unknown as { default: (buf: Buffer) => Promise<{ text: string }> }).default);
  const parsed = await parse(buffer);
  return parsed.text.replace(/\s+/g, " ").trim().slice(0, 12000);
}

export async function fetchGitHubSignals(username: string): Promise<GitHubSignals> {
  const clean = username.trim().replace(/^@/, "");
  if (!clean) {
    return { username: null, public_repos: 0, languages: {}, top_repos: [] };
  }

  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "skillgap-ledger-solohack",
  };

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(clean)}`, {
        headers,
        signal: AbortSignal.timeout(6000),
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(clean)}/repos?per_page=15&sort=pushed`,
        {
          headers,
          signal: AbortSignal.timeout(6000),
        }
      ),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return {
        username: clean,
        public_repos: 0,
        languages: {},
        top_repos: [],
        error: "GitHub lookup failed",
      };
    }

    const user = await userRes.json();
    const repos: Array<{
      name: string;
      description: string | null;
      language: string | null;
      stargazers_count: number;
      fork: boolean;
    }> = await reposRes.json();

    const ownRepos = repos.filter((r) => !r.fork);
    const languages: Record<string, number> = {};
    for (const r of ownRepos) {
      if (r.language) languages[r.language] = (languages[r.language] ?? 0) + 1;
    }

    return {
      username: clean,
      public_repos: Number(user.public_repos ?? ownRepos.length),
      languages,
      top_repos: ownRepos.slice(0, 6).map((r) => ({
        name: r.name,
        description: r.description,
        language: r.language,
        stars: r.stargazers_count,
      })),
    };
  } catch {
    return {
      username: clean,
      public_repos: 0,
      languages: {},
      top_repos: [],
      error: "GitHub timeout",
    };
  }
}