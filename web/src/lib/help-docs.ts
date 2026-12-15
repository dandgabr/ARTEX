// Help-center documentation index and pure helpers.
//
// Localized docs live in web/public/docs/<topic>.<locale>.md and localized
// screenshots live in web/public/docs/images/<locale>/<slug>.webp. Both are
// served by the embedded webui handler at /docs/* (public/ files are copied
// verbatim into the static export and into server/webui/dist). `en` is the
// canonical source of truth; when a localized doc or screenshot is absent the
// viewer falls back cleanly to `en`.
//
// Kept dependency-free so this module stays testable with the plain transpile
// harness (web/src/lib/help-docs.test.mjs).

export type HelpLocale = "tr" | "en" | "fr" | "pt-BR" | "zh-CN" | "zh-TW" | "vi";

export const HELP_LOCALES: readonly HelpLocale[] = ["en", "pt-BR", "fr", "tr", "vi", "zh-CN", "zh-TW"] as const;

export type HelpTopicKind = "tutorial" | "how-to" | "reference" | "explanation";

export type HelpCategoryId =
  | "getting-started"
  | "overview"
  | "engagements"
  | "evidence"
  | "ai-tools"
  | "guardrails"
  | "administration"
  | "reference";

export interface HelpCategory {
  id: HelpCategoryId;
  /** i18n key for the category label. */
  titleKey: string;
  /** i18n key for the one-line category description shown on the Hub. */
  descriptionKey: string;
}

export interface HelpTopic {
  /** Stable topic id, also the markdown file stem. */
  id: string;
  categoryId: HelpCategoryId;
  kind: HelpTopicKind;
  /** i18n key for the topic title (English source text). */
  titleKey: string;
  /** i18n key for the one-line summary (English source text). */
  summaryKey: string;
  /** Extra English/technical terms indexed for bilingual search. */
  keywords: readonly string[];
  /** Primary in-app destination route for the article header CTA, if applicable. */
  actionHref?: string;
  /** i18n key for the header CTA button label. */
  actionLabelKey?: string;
  /** Related topic ids shown at the bottom of the article. */
  relatedIds?: readonly string[];
  /** Featured in the "Start here" strip on the Help Hub. */
  featured?: boolean;
}

export interface HelpHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export const HELP_CATEGORIES: readonly HelpCategory[] = [
  {
    id: "getting-started",
    titleKey: "First steps",
    descriptionKey: "Installation, initial LLM setup and your first completed task",
  },
  {
    id: "overview",
    titleKey: "Overview",
    descriptionKey: "Real-time dashboard telemetry and interactive agent chat",
  },
  {
    id: "engagements",
    titleKey: "Engagements",
    descriptionKey: "Tasks, scope boundaries, findings, assets and reports",
  },
  {
    id: "evidence",
    titleKey: "Evidence",
    descriptionKey: "HTTP traffic capture, proxies, browser automation and tool runs",
  },
  {
    id: "ai-tools",
    titleKey: "AI & Tools",
    descriptionKey: "LLM profiles, agents, skills, tools, Ghidra and MCP servers",
  },
  {
    id: "guardrails",
    titleKey: "Guardrails",
    descriptionKey: "Sandbox isolation, interception rules and approval audit trails",
  },
  {
    id: "administration",
    titleKey: "Administration",
    descriptionKey: "Notifications, chat bots, system logs, telemetry and archiving",
  },
  {
    id: "reference",
    titleKey: "Reference & support",
    descriptionKey: "Troubleshooting playbooks and canonical ARTEX terminology",
  },
] as const;

export const HELP_TOPICS: readonly HelpTopic[] = [
  // 1. First steps (Tutorials)
  {
    id: "getting-started",
    categoryId: "getting-started",
    kind: "tutorial",
    titleKey: "Welcome and first access",
    summaryKey: "Initial setup token, console areas and how ARTEX is organized",
    keywords: ["setup", "token", "login", "onboarding", "install", "docker", "first access"],
    actionHref: "/dashboard",
    actionLabelKey: "Open Dashboard",
    relatedIds: ["quick-setup-llm", "first-engagement", "sandbox-egress"],
    featured: true,
  },
  {
    id: "quick-setup-llm",
    categoryId: "getting-started",
    kind: "tutorial",
    titleKey: "Configure your first LLM",
    summaryKey: "Connect Anthropic, OpenAI-compatible or local Ollama models and run a health check",
    keywords: ["llm", "api key", "anthropic", "openai", "ollama", "health check", "model"],
    actionHref: "/system/llm",
    actionLabelKey: "Open LLM",
    relatedIds: ["llm-profiles", "first-engagement", "troubleshooting"],
    featured: true,
  },
  {
    id: "first-engagement",
    categoryId: "getting-started",
    kind: "tutorial",
    titleKey: "Run your first task",
    summaryKey: "Define an authorized scope, launch an engagement, approve actions and export a report",
    keywords: ["first task", "scope", "engagement", "planner", "worker", "report", "quickstart"],
    actionHref: "/function/tasks",
    actionLabelKey: "Open Tasks",
    relatedIds: ["tasks", "findings", "workspace-reports"],
    featured: true,
  },

  // 2. Overview
  {
    id: "dashboard",
    categoryId: "overview",
    kind: "how-to",
    titleKey: "Dashboard",
    summaryKey: "Monitor active tasks, worker concurrency, severity breakdown and system health",
    keywords: ["dashboard", "metrics", "overview", "status", "workers", "posture"],
    actionHref: "/dashboard",
    actionLabelKey: "Open Dashboard",
    relatedIds: ["tasks", "findings", "logs-settings"],
  },
  {
    id: "chat",
    categoryId: "overview",
    kind: "how-to",
    titleKey: "Chat",
    summaryKey: "Steer agents interactively, use mentions and ask side questions without derailing a run",
    keywords: ["chat", "mentions", "interactive", "side question", "steer", "agent"],
    actionHref: "/chat",
    actionLabelKey: "Open Chat",
    relatedIds: ["agents-dreamer", "tasks", "notifications-chat-bridge"],
  },

  // 3. Engagements
  {
    id: "tasks",
    categoryId: "engagements",
    kind: "how-to",
    titleKey: "Tasks",
    summaryKey: "Task lifecycle, scope syntax, network access policies and custom scanner User-Agents",
    keywords: ["tasks", "scope", "network_access", "task_user_agents", "waf", "soc", "planner", "lifecycle"],
    actionHref: "/function/tasks",
    actionLabelKey: "Open Tasks",
    relatedIds: ["first-engagement", "approval-records", "sandbox-egress"],
  },
  {
    id: "findings",
    categoryId: "engagements",
    kind: "how-to",
    titleKey: "Findings",
    summaryKey: "Finding anatomy, multi-traffic evidence binding, retests and CVE/GHSA advisory triage",
    keywords: [
      "findings",
      "vulnerabilities",
      "evidence",
      "retest",
      "cve",
      "ghsa",
      "nvd",
      "agent_traffic_binding",
      "poc",
    ],
    actionHref: "/function/findings",
    actionLabelKey: "Open Findings",
    relatedIds: ["traffic-proxy", "workspace-reports", "glossary"],
  },
  {
    id: "assets",
    categoryId: "engagements",
    kind: "how-to",
    titleKey: "Assets and sync",
    summaryKey: "Manage discovered hosts, services, tags and synchronize external asset inventories",
    keywords: ["assets", "inventory", "sync", "hosts", "domains", "attack surface"],
    actionHref: "/function/assets",
    actionLabelKey: "Open Assets",
    relatedIds: ["tasks", "asset-interception"],
  },
  {
    id: "workspace-reports",
    categoryId: "engagements",
    kind: "how-to",
    titleKey: "Workspace and reports",
    summaryKey: "Inspect task artifacts in the workspace and generate, review and export penetration test reports",
    keywords: ["workspace", "reports", "export", "markdown", "pdf", "artifacts", "deliverable"],
    actionHref: "/function/workspace",
    actionLabelKey: "Open Workspace",
    relatedIds: ["findings", "tasks", "logs-settings"],
  },
  {
    id: "asset-sync",
    categoryId: "engagements",
    kind: "how-to",
    titleKey: "Asset sync",
    summaryKey: "Import assets from an external inventory over MCP and keep the engagement list up to date",
    keywords: ["asset sync", "inventory", "mcp", "import", "external", "credentials"],
    actionHref: "/function/sync",
    actionLabelKey: "Open Asset Sync",
    relatedIds: ["assets", "workspace-reports", "logs-settings"],
  },
  {
    id: "commands",
    categoryId: "engagements",
    kind: "how-to",
    titleKey: "Tool execution console",
    summaryKey: "Run approved tools by hand with the same sandbox guardrails the agents use",
    keywords: ["commands", "console", "run", "tool", "history"],
    actionHref: "/function/commands",
    actionLabelKey: "Open Tool Execution",
    relatedIds: ["tools-ghidra", "tool-execution-llm-records"],
  },
  {
    id: "tours-shortcuts",
    categoryId: "engagements",
    kind: "how-to",
    titleKey: "Tours and field help",
    summaryKey: "Guided page tours, the ? field help and where to find them",
    keywords: ["tours", "help", "field help", "shortcuts", "onboarding"],
    relatedIds: ["getting-started", "glossary"],
  },

  // 4. Evidence
  {
    id: "traffic-proxy",
    categoryId: "evidence",
    kind: "how-to",
    titleKey: "Traffic, HAR, identity diff and proxies",
    summaryKey:
      "Inspect captured HTTP traffic, export HAR 1.2, compare identities and enable SOCKS5 or transparent proxies",
    keywords: ["traffic", "har", "socks5", "udp", "transparent", "proxy", "diff_identity", "idor", "bola", "replay"],
    actionHref: "/function/traffic",
    actionLabelKey: "Open Traffic",
    relatedIds: ["traffic-rewrite-tamper", "findings", "browser"],
  },
  {
    id: "traffic-rewrite-tamper",
    categoryId: "evidence",
    kind: "reference",
    titleKey: "Rewrite rules and tamper hooks",
    summaryKey: "API-managed HTTP rewrite rules and operator-only tamper hooks for live request/response mutation",
    keywords: ["rewrite", "tamper", "hooks", "ARTEX_TAMPER_HOOKS_ENABLED", "mitm", "api", "mutation"],
    actionHref: "/function/traffic",
    actionLabelKey: "Open Traffic",
    relatedIds: ["traffic-proxy", "interception-rules"],
  },
  {
    id: "browser",
    categoryId: "evidence",
    kind: "how-to",
    titleKey: "Browser",
    summaryKey: "Observe and guide headless browser sessions, SPA authentication flows and DOM screenshots",
    keywords: ["browser", "playwright", "headless", "spa", "dom", "navigation", "cookies"],
    actionHref: "/function/browser",
    actionLabelKey: "Open Browser",
    relatedIds: ["traffic-proxy", "tool-execution-llm-records"],
  },
  {
    id: "tool-execution-llm-records",
    categoryId: "evidence",
    kind: "how-to",
    titleKey: "Tool execution and LLM recording",
    summaryKey: "Audit every command executed by workers and inspect recorded LLM prompt/response exchanges",
    keywords: ["commands", "tool execution", "llm recording", "audit", "transcript", "replay"],
    actionHref: "/function/commands",
    actionLabelKey: "Open Tool Execution",
    relatedIds: ["findings", "logs-settings", "llm-profiles"],
  },

  // 5. AI & Tools
  {
    id: "llm-profiles",
    categoryId: "ai-tools",
    kind: "how-to",
    titleKey: "LLM profiles and local models",
    summaryKey: "Configure providers, failover pools and avoid the four silent blockers when running local models",
    keywords: [
      "llm",
      "profiles",
      "failover",
      "local models",
      "ollama",
      "vllm",
      "llama-server",
      "context_window_k",
      "traffic_capture",
    ],
    actionHref: "/system/llm",
    actionLabelKey: "Open LLM",
    relatedIds: ["quick-setup-llm", "troubleshooting", "agents-dreamer"],
  },
  {
    id: "agents-dreamer",
    categoryId: "ai-tools",
    kind: "how-to",
    titleKey: "Agents and Dreamer",
    summaryKey: "Customize planner/worker personas, model bindings and background Dreamer reflection passes",
    keywords: ["agents", "planner", "worker", "dreamer", "persona", "background", "reflection"],
    actionHref: "/system/agents",
    actionLabelKey: "Open Agent",
    relatedIds: ["llm-profiles", "skills", "chat"],
  },
  {
    id: "skills",
    categoryId: "ai-tools",
    kind: "how-to",
    titleKey: "Skills",
    summaryKey: "Browse, enable and author reusable SKILL.md playbooks that guide agent methodology",
    keywords: ["skills", "skill.md", "playbooks", "methodology", "prompts"],
    actionHref: "/system/skills",
    actionLabelKey: "Open Skill",
    relatedIds: ["agents-dreamer", "tools-ghidra", "mcp"],
  },
  {
    id: "tools-ghidra",
    categoryId: "ai-tools",
    kind: "how-to",
    titleKey: "Tools and Ghidra",
    summaryKey: "Manage security tools, runtime script targets and the optional Ghidra reverse-engineering sidecar",
    keywords: ["tools", "ghidra", "reverse engineering", "binary", "nmap", "nuclei", "vedas", "runtime scripts"],
    actionHref: "/system/tools",
    actionLabelKey: "Open Tools",
    relatedIds: ["sandbox-egress", "mcp", "tool-execution-llm-records"],
  },
  {
    id: "mcp",
    categoryId: "ai-tools",
    kind: "how-to",
    titleKey: "MCP servers and integrations",
    summaryKey: "Connect external MCP servers to ARTEX agents or expose ARTEX to IDEs via artex-mcp-server",
    keywords: ["mcp", "model context protocol", "artex-mcp-server", "stdio", "containers", "ide"],
    actionHref: "/system/mcp",
    actionLabelKey: "Open MCP",
    relatedIds: ["tools-ghidra", "sandbox-egress", "skills"],
  },

  // 6. Guardrails
  {
    id: "sandbox-egress",
    categoryId: "guardrails",
    kind: "explanation",
    titleKey: "Sandbox and egress control",
    summaryKey: "How isolated Docker workers, egress proxy mediation and scope gates prevent unauthorized traffic",
    keywords: ["sandbox", "egress", "isolation", "docker", "proxy", "security", "target gate"],
    actionHref: "/system/intercept",
    actionLabelKey: "Open Interception Rules",
    relatedIds: ["tasks", "interception-rules", "approval-records"],
  },
  {
    id: "interception-rules",
    categoryId: "guardrails",
    kind: "how-to",
    titleKey: "Interception rules",
    summaryKey: "Define automatic allow, block or require-approval rules for high-impact tools and commands",
    keywords: ["interception", "rules", "guardrails", "policy", "block", "approval"],
    actionHref: "/system/intercept",
    actionLabelKey: "Open Interception Rules",
    relatedIds: ["asset-interception", "approval-records", "sandbox-egress"],
  },
  {
    id: "asset-interception",
    categoryId: "guardrails",
    kind: "how-to",
    titleKey: "Asset interception",
    summaryKey: "Protect sensitive hosts, CIDR ranges and production domains from automated probing",
    keywords: ["asset interception", "blocklist", "denylist", "cidr", "production", "exclude"],
    actionHref: "/system/intercept/assets",
    actionLabelKey: "Open Asset Interception",
    relatedIds: ["interception-rules", "assets", "tasks"],
  },
  {
    id: "approval-records",
    categoryId: "guardrails",
    kind: "how-to",
    titleKey: "Approval records",
    summaryKey: "Review pending operator approvals, approve or reject actions and inspect the full decision audit log",
    keywords: ["approvals", "audit", "human in the loop", "pending", "decision", "scope gate"],
    actionHref: "/system/intercept/approvals",
    actionLabelKey: "Open Approval Records",
    relatedIds: ["interception-rules", "tasks", "sandbox-egress"],
  },

  // 7. Administration
  {
    id: "notifications-chat-bridge",
    categoryId: "administration",
    kind: "how-to",
    titleKey: "Notifications and chat bot",
    summaryKey: "Configure webhook/email alerts and bridge ARTEX approvals and updates to Slack, Telegram or Discord",
    keywords: ["notifications", "webhook", "chat bot", "chat bridge", "slack", "telegram", "discord", "alerts"],
    actionHref: "/system/notify",
    actionLabelKey: "Open Notifications",
    relatedIds: ["approval-records", "chat", "logs-settings"],
  },
  {
    id: "logs-settings",
    categoryId: "administration",
    kind: "how-to",
    titleKey: "Logs, telemetry and system settings",
    summaryKey: "Inspect runtime logs, context telemetry, worker concurrency and S3 task archive storage",
    keywords: ["logs", "settings", "telemetry", "ARTEX_CONTEXT_TELEMETRY", "archive", "s3", "concurrency", "workers"],
    actionHref: "/system/settings",
    actionLabelKey: "Open System Settings",
    relatedIds: ["dashboard", "troubleshooting", "workspace-reports"],
  },

  // 8. Reference & support
  {
    id: "troubleshooting",
    categoryId: "reference",
    kind: "reference",
    titleKey: "Troubleshooting",
    summaryKey: "Symptom-to-fix playbooks for LLM health, stalled tasks, local models, proxies and browser issues",
    keywords: ["troubleshooting", "errors", "diagnostics", "debug", "stalled", "401", "timeout", "local models"],
    relatedIds: ["llm-profiles", "sandbox-egress", "logs-settings"],
  },
  {
    id: "glossary",
    categoryId: "reference",
    kind: "reference",
    titleKey: "Glossary",
    summaryKey: "Canonical definitions of ARTEX concepts, roles, gates and evidence terms",
    keywords: ["glossary", "terms", "definitions", "planner", "worker", "scope", "dreamer", "provenance"],
    relatedIds: ["getting-started", "tasks", "findings"],
  },
] as const;

/** Legacy topic ids kept working so bookmarked URLs and old links never 404. */
export const TOPIC_ALIASES: Readonly<Record<string, string>> = {
  reports: "workspace-reports",
  "system-configuration": "llm-profiles",
};

/** Resolve a raw `?topic=` query value to a valid HelpTopic, or undefined when absent/unknown. */
export function resolveTopic(raw: string | null | undefined): HelpTopic | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const canonical = TOPIC_ALIASES[trimmed] ?? trimmed;
  return HELP_TOPICS.find((item) => item.id === canonical);
}

export function getCategory(id: HelpCategoryId): HelpCategory | undefined {
  return HELP_CATEGORIES.find((c) => c.id === id);
}

export function getTopicsByCategory(categoryId: HelpCategoryId): HelpTopic[] {
  return HELP_TOPICS.filter((item) => item.categoryId === categoryId);
}

export function getAdjacentTopics(topicId: string): { prev?: HelpTopic; next?: HelpTopic } {
  const idx = HELP_TOPICS.findIndex((item) => item.id === topicId);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? HELP_TOPICS[idx - 1] : undefined,
    next: idx < HELP_TOPICS.length - 1 ? HELP_TOPICS[idx + 1] : undefined,
  };
}

/** URL of the localized markdown for a topic, e.g. /docs/tasks.pt-BR.md. */
export function docPath(topicId: string, loc: HelpLocale): string {
  return `/docs/${topicId}.${loc}.md`;
}

/** English fallback URL — en is the canonical source of truth for every topic. */
export function docFallbackPath(topicId: string): string {
  return `/docs/${topicId}.en.md`;
}

/** URL of a localized screenshot asset under /docs/images/. */
export function docImagePath(slug: string, loc: HelpLocale): string {
  return `/docs/images/${loc}/${slug}.webp`;
}

/** English fallback URL for a screenshot asset. */
export function docImageFallbackPath(slug: string): string {
  return `/docs/images/en/${slug}.webp`;
}

/**
 * Guard against SPA fallbacks returning index.html with HTTP 200 when a
 * localized markdown file is missing (e.g. behind a reverse proxy or dev server).
 */
export function isHtmlResponse(contentType: string | null | undefined, body: string): boolean {
  const ct = (contentType ?? "").toLowerCase();
  if (ct.includes("text/html") || ct.includes("application/xhtml")) return true;
  const head = body.trimStart().slice(0, 64).toLowerCase();
  return head.startsWith("<!doctype html") || head.startsWith("<html");
}

/** Lowercase + strip Unicode diacritics so PT-BR/FR/TR/VI queries match reliably. */
export function normalizeSearchText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** Filter topics across localized title, summary, category and English technical keywords. */
export function searchHelpTopics(query: string, translate: (key: string) => string): HelpTopic[] {
  const needle = normalizeSearchText(query);
  if (!needle) return [...HELP_TOPICS];
  const terms = needle.split(/\s+/).filter(Boolean);
  return HELP_TOPICS.filter((topic) => {
    const category = getCategory(topic.categoryId);
    const haystack = normalizeSearchText(
      [
        topic.id,
        topic.titleKey,
        translate(topic.titleKey),
        topic.summaryKey,
        translate(topic.summaryKey),
        category ? `${category.titleKey} ${translate(category.titleKey)}` : "",
        ...topic.keywords,
      ].join(" "),
    );
    return terms.every((term) => haystack.includes(term));
  });
}

/** Deterministic heading anchor slug matching HelpMarkdown headings. */
export function slugifyHeading(text: string): string {
  const base = text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return base || "section";
}

/** Extract h2/h3 headings from raw markdown (ignoring fenced code blocks) for the TOC. */
export function extractHeadings(markdown: string): HelpHeading[] {
  const headings: HelpHeading[] = [];
  const counts = new Map<string, number>();
  let inFence = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*(?:```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^(#{2,3})\s+(.+?)\s*#*$/.exec(line);
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const text = match[2].replace(/`([^`]+)`/g, "$1").trim();
    const rawId = slugifyHeading(text);
    const seen = counts.get(rawId) ?? 0;
    counts.set(rawId, seen + 1);
    const id = seen === 0 ? rawId : `${rawId}-${seen + 1}`;
    headings.push({ id, text, level });
  }
  return headings;
}

// EN_SHA_MARKER matches the CI drift marker check-help-docs.mjs requires at the
// end of every non-English doc. It is a build/CI artifact, not content: the
// viewer strips it post-fetch so it never reaches the page. The checker itself
// reads the files from disk and keeps enforcing the marker.
const EN_SHA_MARKER = /^<!--\s*en-sha:[^\n>]*-->\s*$/m;

export function stripEnShaMarker(text: string): string {
  return text.replace(EN_SHA_MARKER, "").trimEnd();
}
