"use client";

import * as React from "react";

import { usePathname } from "next/navigation";

import { CircleQuestionMarkIcon } from "lucide-react";

import { helpEntry } from "@/components/help-popover";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { t } from "@/i18n";
import { PAGE_TOURS, startPageTour, tourForRoute } from "@/lib/page-tours";
import { cn } from "@/lib/utils";

// PageTour is the discreet per-page guided tour: a ghost "?" in the page
// header that runs the steps defined for the current route. Steps may reuse
// HELP_REGISTRY entries (helpEntry) so field explanations are authored once.
//
// Fail-open: a route without a tour, or a step whose anchor/registry entry is
// missing, renders nothing (or silently skips) — never an empty overlay.

export function PageTour({ routeOverride, variant = "page" }: { routeOverride?: string; variant?: "page" | "sheet" }) {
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
          className={cn("text-muted-foreground hover:text-foreground size-7", variant === "sheet" && "ml-1")}
          aria-label={label}
          onClick={() => {
            const segs = route.replace(/^\//, "").split("/").filter(Boolean);
            const key = [route, segs.join("."), segs.slice(-2).join(".")].find((k) => PAGE_TOURS[k]) ?? route;
            startPageTour(key);
          }}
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

// normalizeRoute derives the PAGE_TOURS lookup keys from a pathname. Keys are
// dotted ("system.llm"); lookups try the full dotted path, then the last two
// segments ("system.settings", "settings"), so nested pages inherit their
// parent tour.
function normalizeRoute(pathname: string): string {
  return pathname.replace(/\/$/, "");
}
