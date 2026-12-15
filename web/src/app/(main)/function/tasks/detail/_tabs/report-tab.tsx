"use client";

import * as React from "react";

import { CheckIcon, CopyIcon, FileTextIcon, LanguagesIcon } from "lucide-react";
import { toast } from "sonner";

import { Markdown } from "@/components/markdown";
import { ScrollToEndArea } from "@/components/scroll-to-bottom-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { locale, t } from "@/i18n";
import { api } from "@/lib/api";
import { translateMarkdownSectioned } from "@/lib/translate";
import { copyText } from "@/lib/utils";

export function ReportTab({ taskId }: { taskId: string }) {
  const [report, setReport] = React.useState<string>("");
  const [loading, setLoading] = React.useState(true);
  const [copied, setCopied] = React.useState(false);
  const [view, setView] = React.useState<"original" | "loading" | "localized" | "failed">("original");
  const [localized, setLocalized] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .report(taskId, locale)
      .then((text) => {
        if (active) {
          setReport(text);
          // A freshly loaded report renders in the original language first.
          setView("original");
          setLocalized(null);
        }
      })
      .catch(() => {
        if (active) setReport("");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [taskId]);

  async function translateReport() {
    setView("loading");
    const res = await translateMarkdownSectioned(report, locale);
    if (res.state === "ready" && res.text) {
      setLocalized(res.text);
      setView("localized");
    } else {
      toast.error(t("Translation unavailable — showing the original"));
      setView("original");
    }
  }

  const shown = view === "localized" && localized ? localized : report;

  async function copy() {
    if (!report) return;
    const ok = await copyText(shown);
    if (ok) {
      setCopied(true);
      toast.success(view === "localized" ? t("Localized Markdown copied") : t("Markdown copied"));
      setTimeout(() => setCopied(false), 1500);
    } else {
      toast.error(t("Copy failed; please select the text and copy it manually"));
    }
  }

  let content: React.ReactNode;
  if (loading) {
    content = (
      <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed py-16 text-muted-foreground text-sm">
        <FileTextIcon className="size-8 opacity-40" />
        {t("Loading…")}
      </div>
    );
  } else if (report) {
    content = (
      <ScrollToEndArea contentKey={shown} viewportClassName="max-h-[60vh] rounded-md border bg-muted/20 p-4">
        <Markdown text={shown} />
      </ScrollToEndArea>
    );
  } else {
    content = (
      <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed py-16 text-muted-foreground text-sm">
        <FileTextIcon className="size-8 opacity-40" />
        {t("No report yet")}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-sm">
          <FileTextIcon className="size-4" /> {t("Penetration test report (Markdown)")}
        </CardTitle>
        <div className="flex gap-2">
          {report && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => (view === "localized" ? setView("original") : translateReport())}
              disabled={view === "loading"}
            >
              {view === "loading" ? <LanguagesIcon className="animate-pulse" /> : <LanguagesIcon />}
              {view === "localized" ? t("View original") : t("Translate")}
            </Button>
          )}
          {report && (
            <Button size="sm" variant="outline" onClick={copy}>
              {copied ? <CheckIcon /> : <CopyIcon />} {t("Copy")}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>{content}</CardContent>
    </Card>
  );
}
