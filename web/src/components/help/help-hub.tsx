"use client";

import type { RefObject } from "react";

import {
  Activity,
  ArrowRight,
  BookOpen,
  Bot,
  Compass,
  LayoutDashboard,
  LifeBuoy,
  Rocket,
  Search,
  Settings2,
  ShieldAlert,
  Target,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { t } from "@/i18n";
import {
  getTopicsByCategory,
  HELP_CATEGORIES,
  HELP_TOPICS,
  type HelpCategoryId,
  type HelpTopic,
  type HelpTopicKind,
} from "@/lib/help-docs";
import { startTour } from "@/lib/tour";

const CATEGORY_ICON: Record<HelpCategoryId, typeof Rocket> = {
  "getting-started": Rocket,
  overview: LayoutDashboard,
  engagements: Target,
  evidence: Activity,
  "ai-tools": Bot,
  guardrails: ShieldAlert,
  administration: Settings2,
  reference: BookOpen,
};

const KIND_LABEL_KEY: Record<HelpTopicKind, string> = {
  tutorial: "Tutorial",
  "how-to": "Guide",
  reference: "Reference",
  explanation: "Concept",
};

const POPULAR_QUERIES = ["LLM", "SOCKS5", "MCP", "Dreamer", "Ghidra", "HAR"];

export function HelpHub({
  query,
  onQueryChange,
  filteredTopics,
  onSelectTopic,
  searchInputRef,
}: {
  query: string;
  onQueryChange: (next: string) => void;
  filteredTopics: HelpTopic[];
  onSelectTopic: (topicId: string) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
}) {
  const featured = HELP_TOPICS.filter((item) => item.featured);
  const trimmed = query.trim();

  return (
    <div className="space-y-8">
      {/* Hero + single search bar */}
      <section className="rounded-xl border border-border/70 bg-muted/25 p-5 sm:p-7">
        <div className="max-w-2xl space-y-3">
          <div className="flex items-center gap-2 font-medium text-primary text-xs uppercase tracking-wide">
            <LifeBuoy className="size-4" aria-hidden="true" />
            <span>{t("Help Center")}</span>
          </div>
          <h1 className="font-semibold text-2xl tracking-tight">{t("How can we help you use ARTEX?")}</h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {t("Short guides with examples, screenshots and direct links for every area of the console.")}
          </p>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" className="tactile-press gap-1.5" onClick={() => startTour()}>
              <Compass className="size-3.5" aria-hidden="true" />
              {t("Replay the guided tour")}
            </Button>
          </div>
          <div className="relative pt-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 pt-0.5 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              ref={searchInputRef}
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && query) {
                  e.preventDefault();
                  onQueryChange("");
                }
              }}
              placeholder={t("Search topics, features or terms (e.g. scope, SOCKS5, Ollama, MCP)…")}
              aria-label={t("Search help topics")}
              className="h-10 bg-background pr-16 pl-9 text-sm"
            />
            {query ? (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label={t("Clear search")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ) : (
              <Kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 sm:inline-flex">
                /
              </Kbd>
            )}
          </div>
        </div>
      </section>

      {/* Search results mode */}
      {trimmed ? (
        <section aria-live="polite" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold text-base tracking-tight">
              {t("{count} matching topics", { count: filteredTopics.length })}
            </h2>
            <Button variant="ghost" size="sm" onClick={() => onQueryChange("")}>
              {t("Clear search")}
            </Button>
          </div>
          {filteredTopics.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="space-y-4 py-8 text-center">
                <p className="text-muted-foreground text-sm">
                  {t('No help topics matched "{query}".', { query: trimmed })}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="text-muted-foreground text-xs">{t("Try searching for:")}</span>
                  {POPULAR_QUERIES.map((term) => (
                    <Button key={term} variant="outline" size="xs" onClick={() => onQueryChange(term)}>
                      {term}
                    </Button>
                  ))}
                </div>
                <div>
                  <Button variant="secondary" size="sm" onClick={() => onSelectTopic("troubleshooting")}>
                    {t("Open Troubleshooting")} <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filteredTopics.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTopic(item.id)}
                  className="group flex flex-col items-start gap-1.5 rounded-lg border border-border/70 bg-card p-4 text-left transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-medium text-sm group-hover:text-primary">{t(item.titleKey)}</span>
                    <Badge variant="outline" className="shrink-0 text-[11px]">
                      {t(KIND_LABEL_KEY[item.kind])}
                    </Badge>
                  </div>
                  <span className="text-muted-foreground text-xs leading-relaxed">{t(item.summaryKey)}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Start here strip */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Compass className="size-4 text-primary" aria-hidden="true" />
              <h2 className="font-semibold text-base tracking-tight">{t("Start here")}</h2>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {featured.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTopic(item.id)}
                  className="tactile-press group flex flex-col justify-between gap-3 rounded-xl border border-border/70 bg-card p-4 text-left transition-colors hover:border-primary/40 hover:bg-accent/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="space-y-1.5">
                    <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary text-xs tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="font-medium text-sm group-hover:text-primary">{t(item.titleKey)}</div>
                    <p className="text-muted-foreground text-xs leading-relaxed">{t(item.summaryKey)}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-medium text-primary text-xs">
                    {t("Read guide")}
                    <ArrowRight
                      className="size-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Browse by category (max 3 topics per card + View all) */}
          <section className="space-y-3">
            <h2 className="font-semibold text-base tracking-tight">{t("Browse by area")}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {HELP_CATEGORIES.map((category) => {
                const Icon = CATEGORY_ICON[category.id];
                const topics = getTopicsByCategory(category.id);
                const visible = topics.slice(0, 3);
                const remaining = topics.length - visible.length;
                return (
                  <Card key={category.id} className="gap-3 py-4">
                    <CardHeader className="px-4 pb-0">
                      <CardTitle className="flex items-center gap-2 text-sm">
                        <Icon className="size-4 text-primary" aria-hidden="true" />
                        <span>{t(category.titleKey)}</span>
                      </CardTitle>
                      <CardDescription className="text-xs">{t(category.descriptionKey)}</CardDescription>
                    </CardHeader>
                    <CardContent className="px-4 pt-1">
                      <ul className="space-y-1">
                        {visible.map((topic) => (
                          <li key={topic.id}>
                            <button
                              type="button"
                              onClick={() => onSelectTopic(topic.id)}
                              className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <span className="truncate">{t(topic.titleKey)}</span>
                              <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                      {remaining > 0 && (
                        <button
                          type="button"
                          onClick={() => onSelectTopic(topics[3].id)}
                          className="mt-2 px-2 font-medium text-primary text-xs hover:underline"
                        >
                          {t("View all ({count})", { count: topics.length })}
                        </button>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
