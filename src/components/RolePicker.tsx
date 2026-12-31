"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, Check, X } from "lucide-react";
import type {
  CoreRolePreset,
  ExtendedRolePreset,
  RoleCatalogGroup,
  RolePreset,
} from "@/lib/types";

export const CORE_ROLES: CoreRolePreset[] = [
  "Backend Engineer",
  "Full-Stack Engineer",
  "AI / ML Engineer",
  "Frontend Engineer",
];

export const MARKET_ROLE_GROUPS: RoleCatalogGroup[] = [
  {
    domain: "Infrastructure, Cloud & Reliability",
    roles: [
      {
        title: "DevOps Engineer",
        description:
          "Automates CI/CD pipelines, build/release workflows, and developer infrastructure.",
      },
      {
        title: "Site Reliability Engineer (SRE)",
        description:
          "Focuses on uptime, observability, incident response, and scaling production systems.",
      },
      {
        title: "Cloud Architect / Cloud Engineer",
        description:
          "Designs and manages cloud-native environments (AWS, Azure, GCP) and cost/security trade-offs.",
      },
      {
        title: "Platform Engineer",
        description:
          "Builds internal developer portals, golden paths, and self-service tooling to speed up teams.",
      },
      {
        title: "Release / Build Engineer",
        description:
          "Coordinates packaging, artifact signing, versioning, and multi-environment rollouts.",
      },
      {
        title: "Systems Engineer / Systems Administrator",
        description:
          "Maintains OS-level reliability, networking, virtualization, and core compute.",
      },
      {
        title: "Network Engineer / Cloud Network Specialist",
        description:
          "Configures VPCs, routing, load balancers, DNS, CDNs, and zero-trust connectivity.",
      },
    ],
  },
  {
    domain: "Data & Databases",
    roles: [
      {
        title: "Data Engineer",
        description:
          "Builds ETL/ELT pipelines, warehouses, and streaming systems that feed analytics and apps.",
      },
      {
        title: "Data Scientist",
        description:
          "Applies statistics, experimentation, and modeling to extract business insights.",
      },
      {
        title: "Database Administrator (DBA) / SQL Developer",
        description:
          "Tunes schemas, queries, backups, replication, and database security.",
      },
      {
        title: "Data Analyst / Business Intelligence (BI) Developer",
        description:
          "Builds dashboards, SQL reports, and KPI tracking for business teams.",
      },
    ],
  },
  {
    domain: "Security & Quality",
    roles: [
      {
        title: "Security Engineer / DevSecOps Engineer",
        description:
          "Hardens systems, runs threat modeling, manages IAM/secrets, and embeds security into pipelines.",
      },
      {
        title: "Application Security (AppSec) Engineer / Penetration Tester",
        description:
          "Runs code audits, vulnerability assessments, and offensive security testing.",
      },
      {
        title: "QA Engineer / Software Test Engineer",
        description:
          "Owns test strategy, automation frameworks, regression suites, and release quality.",
      },
      {
        title: "Customer Reliability / Technical Support Engineer (Tier 3)",
        description:
          "Debugs production escalations, reproduces bugs, and bridges support with engineering.",
      },
    ],
  },
  {
    domain: "Specialized Software & Enterprise",
    roles: [
      {
        title: "Mobile App Developer (iOS / Android)",
        description:
          "Builds native or cross-platform apps for phones and tablets.",
      },
      {
        title: "Embedded Software Engineer",
        description:
          "Writes firmware and low-level software for hardware, IoT, automotive, and appliances.",
      },
      {
        title: "Game Developer / Graphics Engineer",
        description:
          "Builds gameplay mechanics, physics, rendering engines, and shaders.",
      },
      {
        title: "ERP / CRM Platform Developer",
        description:
          "Customizes, integrates, and administers enterprise SaaS platforms (e.g., Salesforce, SAP, ServiceNow).",
      },
      {
        title: "Integration Engineer / EDI Specialist",
        description:
          "Connects enterprise apps, payment gateways, and third-party APIs/webhooks.",
      },
    ],
  },
  {
    domain: "Architecture, Product & Leadership",
    roles: [
      {
        title: "Software Architect / Principal Engineer",
        description:
          "Sets cross-team technical direction, system boundaries, and long-term maintainability.",
      },
      {
        title: "Solutions Architect / Sales Engineer",
        description:
          "Maps technical architectures to customer requirements, RFPs, and integrations.",
      },
      {
        title: "Product Manager (Technical)",
        description:
          "Defines roadmap priorities, specs, and customer outcomes alongside engineering.",
      },
      {
        title: "Engineering Manager",
        description:
          "Leads hiring, career growth, delivery health, and execution for one or more squads.",
      },
      {
        title: "Technical Program Manager (TPM)",
        description:
          "Drives complex cross-team technical initiatives, dependencies, and delivery timelines.",
      },
      {
        title: "Systems Analyst / Business Systems Analyst",
        description:
          "Bridges stakeholders and engineers by translating workflows into requirements.",
      },
      {
        title: "Scrum Master / Agile Coach",
        description:
          "Facilitates sprint ceremonies, removes blockers, and improves team delivery cadence.",
      },
    ],
  },
  {
    domain: "Design, Docs & Developer Ecosystem",
    roles: [
      {
        title: "UI/UX Designer / Product Designer",
        description:
          "Designs user flows, wireframes, prototypes, and design systems.",
      },
      {
        title: "Developer Advocate / Developer Relations (DevRel)",
        description:
          "Builds community adoption through docs, SDK samples, talks, and developer feedback.",
      },
      {
        title: "Technical Writer / Documentation Engineer",
        description:
          "Authors API docs, architecture guides, tutorials, and release notes.",
      },
    ],
  },
];

interface RolePickerProps {
  value: RolePreset;
  onChange: (role: RolePreset) => void;
}

export function RolePicker({ value, onChange }: RolePickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const isExtendedSelected = !CORE_ROLES.includes(value as CoreRolePreset);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return MARKET_ROLE_GROUPS;
    return MARKET_ROLE_GROUPS.map((group) => ({
      domain: group.domain,
      roles: group.roles.filter(
        (role) =>
          role.title.toLowerCase().includes(q) ||
          role.description.toLowerCase().includes(q) ||
          group.domain.toLowerCase().includes(q)
      ),
    })).filter((group) => group.roles.length > 0);
  }, [query]);

  const totalMatches = filteredGroups.reduce(
    (sum, group) => sum + group.roles.length,
    0
  );

  function selectExtended(role: ExtendedRolePreset) {
    onChange(role);
    setOpen(false);
    setQuery("");
  }

  return (
    <div ref={containerRef} className="relative mt-2">
      <div className="flex flex-wrap items-center gap-2">
        {CORE_ROLES.map((role) => {
          const active = value === role;
          return (
            <button
              key={role}
              type="button"
              onClick={() => {
                onChange(role);
                setOpen(false);
              }}
              className={`border px-3 py-1.5 text-sm transition-colors ${
                active
                  ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#F7F6F2]"
                  : "border-[var(--rule-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
              }`}
            >
              {role}
            </button>
          );
        })}

        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="listbox"
          onClick={() => setOpen((prev) => !prev)}
          className={`inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-xs transition-colors ${
            isExtendedSelected || open
              ? "border-[var(--accent-cobalt)] bg-[var(--bg-surface)] text-[var(--accent-cobalt)]"
              : "border-[var(--rule-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
          }`}
        >
          <span className="max-w-[220px] truncate">
            {isExtendedSelected ? value : "More roles (30)"}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {open && (
        <div
          role="listbox"
          aria-label="In-demand market roles"
          className="mt-2 w-full border border-[var(--ink-primary)] bg-[var(--bg-surface)]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[var(--rule-hairline)] px-4 py-3">
            <div className="flex flex-1 items-center gap-2">
              <Search className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 30 roles or keywords (e.g. CI/CD, SQL, Salesforce, shaders)..."
                autoFocus
                className="w-full bg-transparent text-sm text-[var(--ink-primary)] outline-none placeholder:text-[var(--ink-muted)]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              {totalMatches} / 30
            </span>
          </div>

          <div className="max-h-96 overflow-y-auto p-4">
            {filteredGroups.length > 0 ? (
              <div className="space-y-5">
                {filteredGroups.map((group) => (
                  <div key={group.domain}>
                    <p className="border-b border-[var(--rule-hairline)] pb-1 font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                      {group.domain}
                    </p>
                    <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                      {group.roles.map((role) => {
                        const selected = value === role.title;
                        return (
                          <button
                            key={role.title}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onClick={() => selectExtended(role.title)}
                            className={`flex flex-col items-start border px-3 py-2 text-left transition-colors ${
                              selected
                                ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#F7F6F2]"
                                : "border-transparent bg-transparent text-[var(--ink-primary)] hover:border-[var(--rule-hairline)] hover:bg-[var(--bg-canvas)]"
                            }`}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="text-xs font-medium">
                                {role.title}
                              </span>
                              {selected && (
                                <Check className="h-3.5 w-3.5 shrink-0" />
                              )}
                            </div>
                            <span
                              className={`mt-0.5 text-[11px] leading-snug ${
                                selected
                                  ? "text-[#DCDAD3]"
                                  : "text-[var(--ink-muted)]"
                              }`}
                            >
                              {role.description}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center font-mono text-xs text-[var(--ink-muted)]">
                No matching roles for &ldquo;{query}&rdquo;. Clear the search or
                paste a custom JD below.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
