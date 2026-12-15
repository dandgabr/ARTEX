"use client";

import type { ReactNode } from "react";

import { AlertTriangle, Info, Lightbulb, ShieldAlert } from "lucide-react";

import { t } from "@/i18n";
import { cn } from "@/lib/utils";

export type HelpCalloutVariant = "NOTE" | "TIP" | "IMPORTANT" | "WARNING";

const CALLOUT_META: Record<
  HelpCalloutVariant,
  {
    labelKey: string;
    icon: typeof Info;
    containerClass: string;
    titleClass: string;
  }
> = {
  NOTE: {
    labelKey: "Note",
    icon: Info,
    containerClass: "border-l-[var(--primary)] bg-primary/[0.06] dark:bg-primary/[0.11]",
    titleClass: "text-primary",
  },
  TIP: {
    labelKey: "Tip",
    icon: Lightbulb,
    containerClass: "border-l-[var(--chart-2)] bg-[color-mix(in_oklch,var(--chart-2)_9%,transparent)]",
    titleClass: "text-[var(--chart-2)]",
  },
  IMPORTANT: {
    labelKey: "Important",
    icon: ShieldAlert,
    containerClass: "border-l-[var(--chart-3)] bg-[color-mix(in_oklch,var(--chart-3)_9%,transparent)]",
    titleClass: "text-[var(--chart-3)]",
  },
  WARNING: {
    labelKey: "Warning",
    icon: AlertTriangle,
    containerClass: "border-l-[var(--chart-4)] bg-[color-mix(in_oklch,var(--chart-4)_10%,transparent)]",
    titleClass: "text-[var(--chart-4)]",
  },
};

export function HelpCallout({
  variant,
  children,
  className,
}: {
  variant: HelpCalloutVariant;
  children: ReactNode;
  className?: string;
}) {
  const meta = CALLOUT_META[variant];
  const Icon = meta.icon;
  return (
    <aside
      role="note"
      aria-label={t(meta.labelKey)}
      className={cn(
        "my-5 max-w-[68ch] rounded-r-lg border border-border/60 border-l-[3px] px-4 py-3 text-[14px] text-foreground leading-relaxed",
        meta.containerClass,
        className,
      )}
    >
      <div
        className={cn("mb-1 flex items-center gap-1.5 font-semibold text-xs uppercase tracking-wide", meta.titleClass)}
      >
        <Icon className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{t(meta.labelKey)}</span>
      </div>
      <div className="space-y-1.5 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">{children}</div>
    </aside>
  );
}
