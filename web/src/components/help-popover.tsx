"use client";

import * as React from "react";

import { CircleQuestionMarkIcon } from "lucide-react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { t } from "@/i18n";

// FieldHelp adds the localized "?" affordance next to a form label or column
// header: what the field is, what is expected there, and an optional pointer
// into the Help Center.
//
// Fail-open: a field id with no registry entry renders nothing at all, so
// adding the component to a form never leaks a raw key or an empty bubble.

export interface HelpEntry {
  /** English sentence (i18n key = text) for the popover title. */
  title: string;
  /** English sentence (i18n key = text) for the 1–3 sentence body. */
  body: string;
  /** Optional Help Center topic id for the "full documentation" link. */
  topic?: string;
}

// Registry keyed by `screen.field`. Entries live here next to the forms so a
// field edit and its help edit land in the same PR; the checker (test:i18n)
// validates the translated keys exist in every locale file.
export const HELP_REGISTRY: Record<string, HelpEntry> = {
  "task.scope": {
    title: "Scope of the task",
    body: "Domains, hosts and networks the agents are allowed to test. Only approved scope entries grant worker network egress; everything else is blocked. Define the narrowest scope that covers the engagement.",
    topic: "tasks",
  },
  "task.goals": {
    title: "Final verifiable goals",
    body: "Outcomes the agents must prove, one per line. Adding or editing a goal notifies the planner and can revive a finished task.",
    topic: "tasks",
  },
  "llm.profile": {
    title: "LLM profile",
    body: "Provider, base URL, API key and model name. The active profile serves the planner and workers; fallback profiles take over automatically when the primary is unhealthy.",
    topic: "system-configuration",
  },
  "settings.worker-concurrency": {
    title: "Worker concurrency",
    body: "How many agents run in parallel. Applies to tasks started after the change. Each worker consumes LLM tokens; size it against your provider's rate limits.",
    topic: "system-configuration",
  },
  "intercept.rule": {
    title: "Interception rule",
    body: "Rewrites, delays or blocks matching traffic through the proxy. Rules apply to live task traffic and are audited.",
    topic: "system-configuration",
  },
  "notify.channel": {
    title: "Notification channel",
    body: "Where task events are delivered (webhook, chat bridge). Events include task finished, approval requested and finding confirmed.",
    topic: "system-configuration",
  },
  // ── Wave 1 screens ─────────────────────────────────────────────────────────
  "tasks.detail.overview": {
    title: "Task overview",
    body: "Live state of the engagement: lifecycle status, planner/worker sessions and execution history. Pausing stops new execution but keeps sessions, traffic and findings.",
    topic: "tasks",
  },
  "tasks.detail.graph": {
    title: "Exploration graph",
    body: "The coverage graph of discovered assets: what the agents found, how nodes relate and where testing stopped. Reads as the map of the engagement.",
    topic: "tasks",
  },
  "tasks.detail.lifecycle": {
    title: "Lifecycle actions",
    body: "Pause/resume are safe and reversible; deletion is destructive and removes sessions, traffic and findings together. Approvals pause only the affected intent.",
    topic: "tasks",
  },
  "findings.views": {
    title: "Finding views",
    body: "All findings lists every confirmed item; grouping by task or asset shows the same data organized by where it came from.",
    topic: "findings",
  },
  "findings.detail.digest": {
    title: "Digest and evidence",
    body: "The digest is the agent's interpretation; the evidence/PoC below it is the verbatim proof bound to captured traffic. Always check the evidence before accepting the claim.",
    topic: "findings",
  },
  "findings.detail.retest": {
    title: "Retest",
    body: "Re-executes the finding's proof and attaches fresh evidence. The finding keeps its history; the report that cites older evidence is marked stale until regenerated.",
    topic: "findings",
  },
  "findings.detail.traffic": {
    title: "Linked traffic",
    body: "The exact HTTP exchanges that prove the finding, captured at test time. Open them to see the request/response the narrative refers to.",
    topic: "findings",
  },
  "assets.dsl": {
    title: "Asset search DSL",
    body: "The search box accepts a query language for structured asset lookup (type, labels, attributes). Use it to slice the inventory precisely instead of scrolling.",
    topic: "assets",
  },
  "assets.kinds": {
    title: "Asset kinds",
    body: "Companies, root domains, subdomains, IPs, services, endpoints and web apps \u2014 each kind shows its discovery source. Relations link assets to the findings and tasks that touched them.",
    topic: "assets",
  },
  "assets.coverage": {
    title: "Coverage state",
    body: "Per-asset testing state: examined, open gaps and unexamined classes. Unexamined is never clean \u2014 it means not tested yet.",
    topic: "assets",
  },
  "sync.source": {
    title: "Sync source (MCP)",
    body: "The external inventory the assets come from: an MCP endpoint and its API key. The key is write-only \u2014 leave empty to keep the current value.",
    topic: "sync",
  },
  "sync.scope": {
    title: "What to sync",
    body: "Pick which asset kinds and fields the sync imports. Synced assets join the engagement inventory and are treated like discovered assets afterwards.",
    topic: "sync",
  },
  "sync.run": {
    title: "Running a sync",
    body: "Sync is manual and explicit: run it when the external inventory changed. Check the last-synced state and the imported count after each run.",
    topic: "sync",
  },

  // ── Wave 2 screens ─────────────────────────────────────────────────────────
  "agents.lifecycle": {
    title: "Agents and runtime",
    body: "An agent definition is the configured role; the runtime instance is what executes a task. Tool grants, prompts and budgets apply to subsequently started tasks.",
    topic: "agents-dreamer",
  },
  "agents.skills": {
    title: "Skill visibility",
    body: "Check which Skills this agent may load. Unchecked skills are invisible to the agent: invoking one is rejected with a not-linked hint, never executed.",
    topic: "agents-dreamer",
  },
  "skills.install": {
    title: "Installing skills",
    body: "Create a skill from scratch or upload a zip with SKILL.md plus helpers. The name must match the directory; agents load skills at task start from the library.",
    topic: "skills",
  },
  "tools.grants": {
    title: "Tool execution scope",
    body: "System tools are built-in; custom tools are declared commands the sandbox may run. Both are bound per agent: an agent without the grant cannot call the tool.",
    topic: "tools-ghidra",
  },
  "mcp.servers": {
    title: "MCP servers",
    body: "External tool providers over the Model Context Protocol. Each server declares its transport and credentials; its tools stay locked until a skill or visibility grants access.",
    topic: "mcp",
  },
  "intercept.rules.match": {
    title: "Rule matching",
    body: "A rule declares a matcher (argv prefix, tool, target) and an action (deny, ask, allow). Order matters: the first matching rule decides. Keep the list narrow \u2014 every deny is a blocked intent.",
    topic: "interception-rules",
  },
  "approvals.queue": {
    title: "Approval queue",
    body: "Pending approvals pause the affected intent. Decide with a reason: the decision and its justification are audited. Approve only what you have verified in the traffic view.",
    topic: "approval-records",
  },
  "notify.routing": {
    title: "Event routing",
    body: "Rules map task events to channels: task finished, approval requested, finding confirmed at a minimum severity. Unrouted events go nowhere \u2014 review the mapping after adding a channel.",
    topic: "notifications-chat-bridge",
  },
  "workspace.artifacts": {
    title: "Workspace artifacts",
    body: "The task working directory: files the agents wrote, uploads and exports. Sizes update per task; exports are plain markdown deliverables you can take to the client.",
    topic: "workspace-reports",
  },
  "traffic.capture": {
    title: "Captured exchanges",
    body: "Every HTTP exchange the agents generated, bound to task and finding. Filter by host/path/status, open an exchange to read the full request/response, and export it into a finding as evidence.",
    topic: "traffic-proxy",
  },

  // ── Wave 3 screens ─────────────────────────────────────────────────────────
  "llm_records.view": {
    title: "LLM recording",
    body: "Every LLM call the platform made: prompt/response, latency and token spend per profile. Use it to debug agent behavior and to tune which profile serves which agent.",
    topic: "tool-execution-llm-records",
  },
  "logs.levels": {
    title: "Log levels and filtering",
    body: "System logs stream live; filter by level (info/warn/error) and search by text. Retention is short \u2014 export the window you need before it rotates.",
    topic: "logs-settings",
  },
  "commands.console": {
    title: "Tool execution console",
    body: "Run approved tools by hand with the same sandbox guardrails agents use. The history below records every execution with its arguments and result.",
    topic: "tool-execution-llm-records",
  },
  "browser.session": {
    title: "Shared browser",
    body: "A real browser session the agents can drive, for targets that need JavaScript. Take over to inspect manually; hand back so the agents continue from your state.",
    topic: "browser",
  },
  "chat.mode": {
    title: "Chat modes",
    body: "Chat talks to the platform assistant without a task running, or to the task's main agent when one is selected. Task context and approvals follow the selected scope.",
    topic: "chat",
  },
  "intercept_assets.scope": {
    title: "Asset interception",
    body: "Controls which discovered assets the agents may interact with. Approved entries extend worker egress; unapproved ones stay out of reach.",
    topic: "asset-interception",
  },
  "chat_bridge.token": {
    title: "Chat bridge token",
    body: "The token binds this bridge to one chat app conversation. Revoke and regenerate it if the chat app may have leaked it.",
    topic: "notifications-chat-bridge",
  },
};

// ── Shared concepts ─────────────────────────────────────────────────────────
// Cross-screen vocabulary; one entry, translated once, referenced by many
// screens. Promote a local entry here once ≥2 screens point at it.
export const CONCEPTS: Record<string, HelpEntry> = {
  "concepts.severity": {
    title: "Severity",
    body: "Operator-facing priority of a finding: Critical, High, Medium, Low or info. Severity is assigned by the agent and editable by you; the report reflects your confirmed classification.",
    topic: "findings",
  },
  "concepts.confidence": {
    title: "Proof strength and confidence",
    body: "How strongly the evidence backs a claim: proof-of-exploit level, verification state and counterevidence. A finding without strong proof is never presented as certain.",
    topic: "findings",
  },
  "concepts.disposition": {
    title: "Disposition (triage)",
    body: "Your decision about a finding: confirmed, false positive, duplicate or ignored. Disposed-out findings leave the report; the decision is auditable.",
    topic: "findings",
  },
  "concepts.asset": {
    title: "Asset",
    body: "A discovered entity of the engagement: company, root domain, subdomain, IP, service, endpoint or web app. Assets are the nodes the agents explore and test.",
    topic: "assets",
  },
  "concepts.retention": {
    title: "Retention",
    body: "How long recordings, archives and logs are kept before cleanup. Storage options and retention windows live in System Settings; exports let you keep evidence beyond retention.",
    topic: "logs-settings",
  },
  "concepts.evidence": {
    title: "Evidence",
    body: "Verbatim proof (tool output or HTTP exchange) bound to captured traffic. Never paraphrased or edited — the narrative interprets it; the evidence proves it.",
    topic: "findings",
  },
};

export function helpEntry(field: string): HelpEntry | null {
  return HELP_REGISTRY[field] ?? CONCEPTS[field] ?? null;
}

export function HelpPopover({ field, label }: { field: string; label?: string }) {
  const entry = helpEntry(field);
  if (!entry) return null;
  const title = t(entry.title);
  const body = t(entry.body);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={t("Help about {field}", { field: label ?? title })}
          className="text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-full transition-colors focus-visible:outline-ring/60 focus-visible:outline-2"
        >
          <CircleQuestionMarkIcon aria-hidden="true" className="size-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <p className="font-medium text-sm">{title}</p>
        <p className="mt-1 text-muted-foreground text-sm leading-relaxed">{body}</p>
        {entry.topic && (
          <a
            href={`/help?topic=${entry.topic}`}
            className="text-foreground mt-2 inline-block text-xs underline-offset-2 hover:underline"
          >
            {t("Open the documentation")}
          </a>
        )}
      </PopoverContent>
    </Popover>
  );
}
