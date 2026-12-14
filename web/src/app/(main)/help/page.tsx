"use client";

import React, { useCallback, useEffect, useState } from "react";

import { useSearchParams } from "next/navigation";

import { LifeBuoy, RefreshCw } from "lucide-react";

import { Markdown } from "@/components/markdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { locale, t } from "@/i18n";
import { fetchStaticDoc } from "@/lib/api-fetch";
import { docFallbackPath, docPath, HELP_TOPICS } from "@/lib/help-docs";
import { cn } from "@/lib/utils";

// Viewer states. `missing` is a soft failure of both the localized and the
// fallback fetch (e.g. a topic removed from the index before the docs were
// rebuilt) and renders an error card, never a spinner loop.
type DocState = { kind: "loading" } | { kind: "ready"; content: string; translated: boolean } | { kind: "error" };

// useSearchParams must sit under a Suspense boundary for static export.
export default function HelpPage() {
  return (
    <React.Suspense fallback={null}>
      <HelpContent />
    </React.Suspense>
  );
}
function HelpContent() {
  const searchParams = useSearchParams();
  const topicParam = searchParams.get("topic") ?? "";
  const topic = HELP_TOPICS.find((item) => item.id === topicParam) ?? HELP_TOPICS[0];

  const [state, setState] = useState<DocState>({ kind: "loading" });
  const [_attempt, setAttempt] = useState(0);

  const selectTopic = useCallback((id: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set("topic", id);
    window.history.replaceState(null, "", url);
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setState({ kind: "loading" });
    void (async () => {
      try {
        const res = await fetchStaticDoc(docPath(topic.id, locale));
        if (res.ok) {
          const content = await res.text();
          if (!cancelled) setState({ kind: "ready", content, translated: true });
          return;
        }
        const fallbackUrl = docFallbackPath(topic.id);
        const fallback = await fetchStaticDoc(fallbackUrl);
        if (fallback.ok) {
          const content = await fallback.text();
          if (!cancelled) setState({ kind: "ready", content, translated: false });
          return;
        }
        if (!cancelled) setState({ kind: "error" });
      } catch {
        if (!cancelled) setState({ kind: "error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [topic.id]);

  return (
    <div className="flex flex-1 flex-col gap-4 pb-6">
      <div>
        <h1 className="flex items-center gap-2 font-semibold text-lg tracking-tight">
          <LifeBuoy className="size-4.5" aria-hidden="true" /> {t("Help")}
        </h1>
        <p className="text-muted-foreground text-xs">{t("Documentation of the platform in your language")}</p>
      </div>

      <div className="flex flex-1 flex-col gap-4 lg:flex-row">
        <nav aria-label={t("Help")} className="shrink-0 lg:w-56">
          <ul className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {HELP_TOPICS.map((item) => (
              <li key={item.id} className="shrink-0 lg:shrink">
                <button
                  type="button"
                  data-active={item.id === topic.id}
                  onClick={() => item.id !== topic.id && selectTopic(item.id)}
                  className={cn(
                    "w-full rounded-md border px-3 py-2 text-left text-sm transition-colors",
                    "hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring/60",
                    item.id === topic.id ? "border-primary/30 bg-accent" : "border-transparent",
                  )}
                >
                  <span className="block font-medium">{t(item.titleKey)}</span>
                  <span className="block text-muted-foreground text-xs">{t(item.summaryKey)}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <Card className="min-w-0 flex-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              {t(topic.titleKey)}
              {state.kind === "ready" && !state.translated && (
                <Badge variant="outline" className="text-muted-foreground text-xs">
                  {t("This page is not translated yet — showing the English version")}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="min-w-0">
            {state.kind === "loading" && (
              <div className="space-y-2" aria-busy="true">
                {[0, 1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-4 w-full animate-pulse rounded bg-muted"
                    style={{ width: `${88 - n * 9}%` }}
                  />
                ))}
                <span className="sr-only">{t("Loading documentation")}</span>
              </div>
            )}
            {state.kind === "error" && (
              <div className="flex flex-col items-start gap-3 py-6">
                <p className="text-muted-foreground text-sm">{t("Failed to load this documentation page")}</p>
                <Button variant="outline" size="sm" onClick={() => setAttempt((n) => n + 1)}>
                  <RefreshCw aria-hidden="true" className="size-3.5" /> {t("Try again")}
                </Button>
              </div>
            )}
            {state.kind === "ready" && (
              <div className="max-w-3xl text-sm leading-relaxed [&_h2]:mt-6 [&_h2]:mb-2 [&_h2]:font-semibold [&_h2]:text-base [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:font-medium [&_li]:my-1 [&_p]:my-2 [&_table]:my-3">
                <Markdown text={state.content} />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
