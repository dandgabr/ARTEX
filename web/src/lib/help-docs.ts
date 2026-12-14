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
  /** i18n key for the topic title: help.topics.<id>.title */
  titleKey: string;
  /** i18n key for the one-line summary: help.topics.<id>.summary */
  summaryKey: string;
}

export const HELP_TOPICS: HelpTopic[] = [
  {
    id: "getting-started",
    titleKey: "help.topics.getting-started.title",
    summaryKey: "help.topics.getting-started.summary",
  },
  { id: "tasks", titleKey: "help.topics.tasks.title", summaryKey: "help.topics.tasks.summary" },
  { id: "findings", titleKey: "help.topics.findings.title", summaryKey: "help.topics.findings.summary" },
  { id: "reports", titleKey: "help.topics.reports.title", summaryKey: "help.topics.reports.summary" },
  {
    id: "system-configuration",
    titleKey: "help.topics.system-configuration.title",
    summaryKey: "help.topics.system-configuration.summary",
  },
  {
    id: "troubleshooting",
    titleKey: "help.topics.troubleshooting.title",
    summaryKey: "help.topics.troubleshooting.summary",
  },
  {
    id: "glossary",
    titleKey: "help.topics.glossary.title",
    summaryKey: "help.topics.glossary.summary",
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
