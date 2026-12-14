// Help-center documentation index.
//
// The localized docs live in web/public/docs/<topic>.<locale>.md and are served
// by the embedded webui handler at /docs/*.md (public/ files are copied verbatim
// into the static export and into server/webui/dist). en is the source of truth;
// when the UI locale has no translated file yet the viewer falls back to en.

/**
 * UI locale code from @/i18n. Kept as a type-only import so this module stays
 * dependency-free and testable with the plain transpile harness.
 */
export type HelpLocale = "tr" | "en" | "fr" | "pt-BR" | "zh-CN" | "zh-TW" | "vi";

export interface HelpTopic {
  /** Stable topic id, also the markdown file stem. */
  id: string;
  /** i18n key for the topic title: English topic title */
  titleKey: string;
  /** i18n key for the one-line summary: English topic summary */
  summaryKey: string;
}

export const HELP_TOPICS: HelpTopic[] = [
  {
    id: "getting-started",
    titleKey: "First steps",
    summaryKey: "Installation, first access and your first task",
  },
  { id: "tasks", titleKey: "Tasks", summaryKey: "Task lifecycle, scope and approvals" },
  { id: "findings", titleKey: "Findings", summaryKey: "Finding anatomy, evidence and retests" },
  { id: "reports", titleKey: "Reports", summaryKey: "Report generation, quality and export" },
  {
    id: "system-configuration",
    titleKey: "System configuration",
    summaryKey: "LLM profiles, agents, skills and tools",
  },
  {
    id: "troubleshooting",
    titleKey: "Troubleshooting",
    summaryKey: "Common errors, diagnostics and support",
  },
  {
    id: "glossary",
    titleKey: "Glossary",
    summaryKey: "ARTEX terms and what they mean",
  },
];

/** URL of the localized markdown for a topic, e.g. /docs/tasks.pt-BR.md. */
export function docPath(topicId: string, loc: HelpLocale): string {
  return `/docs/${topicId}.${loc}.md`;
}

/** English fallback URL — en is the source of truth for every topic. */
export function docFallbackPath(topicId: string): string {
  return `/docs/${topicId}.en.md`;
}
