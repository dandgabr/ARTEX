"use client";

import * as React from "react";

import { usePathname } from "next/navigation";

import { CircleQuestionMarkIcon } from "lucide-react";

import { helpEntry } from "@/components/help-popover";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { t } from "@/i18n";
import { PAGE_TOURS, startPageTour, tourForRoute } from "@/lib/page-tours";

// PageTour is the discreet per-page guided tour: a ghost "?" in the page
// header that runs the steps defined for the current route. Steps may reuse
// HELP_REGISTRY entries (helpEntry) so field explanations are authored once.
//
// Fail-open: a route without a tour, or a step whose anchor/registry entry is
// missing, renders nothing (or silently skips) — never an empty overlay.

export function PageTour({ routeOverride }: { routeOverride?: string }) {
  const pathname = usePathname() ?? "";
  const route = routeOverride ?? normalizeRoute(pathname);
  const steps = tourForRoute(route);
  if (!steps.length) return null;

  const label = t("Page tour: what each field means");
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 text-muted-foreground hover:text-foreground"
          aria-label={label}
          onClick={() => startPageTour(route)}
        >
          <CircleQuestionMarkIcon aria-hidden="true" className="size-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="left">
        <p className="text-xs">{t("Run the guided tour for this page")}</p>
      </TooltipContent>
    </Tooltip>
  );
}

// normalizeRoute maps a pathname to a PAGE_TOURS key: dynamic ids collapse to
// their parent (e.g. /function/tasks/new → tasks.new when the page declares it;
// /system/agents/42 → system.agents). PAGE_TOURS keys are route prefixes.
function normalizeRoute(pathname: string): string {
  return pathname.replace(/\/$/, "");
}

export const _countPageTours = () => Object.keys(PAGE_TOURS).length;
