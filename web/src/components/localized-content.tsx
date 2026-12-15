"use client";

import { useEffect, useState } from "react";

import { LanguagesIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { type Locale, t } from "@/i18n";
import { contentTranslationEnabled, translateContent } from "@/lib/translate";
import { cn } from "@/lib/utils";

// LocalizedContent renders one bounded block of LLM-generated prose (a finding
// narrative, a report section, a skill file) with display-time translation.
//
// Defaults to the original text. When the user asks for it (the per-block
// button, or the global toggle read once on mount), the block translates via
// POST /api/translate and shows a small "translated" badge with a "view
// original" action — the original is always one click away and evidence blocks
// are never sent to the translator (the callers decide what is prose).
//
// Failures are silent by design: unavailable translation just keeps the
// original text.

interface LocalizedContentProps {
  /** The original (English) prose text. Rendered verbatim as the fallback. */
  text: string;
  /** Current UI locale — the translation target. */
  locale: Locale;
  /** Extra classes for the content wrapper. */
  className?: string;
  /** Render the text as markdown-ish prose (default: plain paragraphs). */
  prose?: boolean;
}

type ViewState = { kind: "original" } | { kind: "loading" } | { kind: "translated"; text: string } | { kind: "failed" };

export function LocalizedContent({ text, locale, className, prose = false }: LocalizedContentProps) {
  const [view, setView] = useState<ViewState>({ kind: "original" });
  const [autoOn] = useState(() => contentTranslationEnabled());

  // Auto-translate once on mount when the user has the global toggle on.
  useEffect(() => {
    if (!autoOn) return;
    let cancelled = false;
    setView({ kind: "loading" });
    void translateContent(text, locale).then((res) => {
      if (cancelled) return;
      if (res.state === "ready" && res.translated) setView({ kind: "translated", text: res.translated });
      else setView({ kind: "original" });
    });
    return () => {
      cancelled = true;
    };
    // text/locale change re-evaluates; autoOn is read once on mount by design
    // (matches the locale-is-static module design of i18n).
    // eslint-disable-next-line react-hooks/exhaustive-deps -- autoOn intentionally read once
  }, [text, locale, autoOn]); // autoOn read once: the toggle applies to new mounts

  const requestTranslation = () => {
    setView({ kind: "loading" });
    void translateContent(text, locale).then((res) => {
      if (res.state === "ready" && res.translated) setView({ kind: "translated", text: res.translated });
      else setView({ kind: "original" });
    });
  };

  if (view.kind === "loading") {
    return (
      <div className={cn("space-y-1.5", className)} aria-busy="true">
        <Skeleton className="h-4 w-[92%]" />
        <Skeleton className="h-4 w-[84%]" />
        <Skeleton className="h-4 w-[60%]" />
      </div>
    );
  }

  if (view.kind === "original") {
    return (
      <div className={cn("relative", className)}>
        {prose ? <p className="whitespace-pre-wrap text-sm leading-relaxed">{text}</p> : <span>{text}</span>}
        <Button
          variant="ghost"
          size="sm"
          className="mt-1 h-6 gap-1 px-1.5 text-muted-foreground text-xs"
          onClick={requestTranslation}
        >
          <LanguagesIcon aria-hidden="true" className="size-3" />
          {t("Translate")}
        </Button>
      </div>
    );
  }

  if (view.kind === "failed") {
    // Unreachable via the request paths above, but keep the original safe.
    return <div className={className}>{text}</div>;
  }

  return (
    <div className={cn("relative", className)}>
      <div className="mb-1 flex items-center gap-2">
        <Badge variant="outline" className="text-[10px] text-muted-foreground">
          {t("Translated automatically")}
        </Badge>
        <button
          type="button"
          onClick={() => setView({ kind: "original" })}
          className="text-[11px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
        >
          {t("View original")}
        </button>
      </div>
      {prose ? <p className="whitespace-pre-wrap text-sm leading-relaxed">{view.text}</p> : <span>{view.text}</span>}
    </div>
  );
}
