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
};

export function helpEntry(field: string): HelpEntry | null {
  return HELP_REGISTRY[field] ?? null;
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
