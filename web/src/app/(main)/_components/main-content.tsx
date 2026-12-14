"use client";

import { type ReactNode, useEffect, useState } from "react";

import { usePathname } from "next/navigation";

import { X } from "lucide-react";

import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { useServerHealth } from "@/hooks/use-server-health";
import { t } from "@/i18n";
import { getLocalStorageValue, setLocalStorageValue } from "@/lib/local-storage.client";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

import { TargetGatePostureBanner } from "./target-gate-posture-banner";

// Task detail pages stay as-is: they bring their own header/Tabs and padding, so no extra padding is stacked here.
function isFullBleed(pathname: string) {
  const p = (() => {
    try {
      return decodeURIComponent(pathname);
    } catch {
      return pathname;
    }
  })();
  // Static export enables trailingSlash, so the list page's own pathname is "/function/tasks/",
  // strip the trailing slash before the prefix test, or the list page would be mistaken for a detail page.
  const normalized = p.replace(/\/+$/, "");
  return normalized.startsWith("/function/tasks/");
}

const RELEASES_URL = "https://github.com/BaaRai/ARTEX/releases";
const UPDATE_DISMISSED_KEY = "artex-update-dismissed";

export function MainContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { isMobile, open } = useSidebar();
  const sidebarCollapsible = usePreferencesStore((s) => s.sidebarCollapsible);
  const { latestVersion, isolationDegradedReason } = useServerHealth();

  const [dismissedVersion, setDismissedVersion] = useState<string>("");
  const [showDegradedDetail, setShowDegradedDetail] = useState(false);

  useEffect(() => {
    setDismissedVersion(getLocalStorageValue(UPDATE_DISMISSED_KEY) ?? "");
  }, []);

  const showUpdate = Boolean(latestVersion && dismissedVersion !== latestVersion);
  const fullBleed = isFullBleed(pathname);

  // Without a global topbar, keep a floating SidebarTrigger available whenever the
  // sidebar is hidden off-screen (mobile drawer or desktop offcanvas collapsed)
  // on non-full-bleed pages (task detail pages render their own SidebarTrigger).
  const needsFloatingTrigger = !fullBleed && (isMobile || (!open && sidebarCollapsible === "offcanvas"));

  // Not dismissible: it stays as long as the server runs without agent isolation.
  const isolationBanner =
    isolationDegradedReason !== null ? (
      <div
        role="alert"
        className="flex shrink-0 flex-wrap items-center justify-center gap-x-2 gap-y-1 border-destructive/40 border-b bg-destructive/10 px-4 py-1.5 text-destructive text-xs"
      >
        <span>
          {t(
            "Agent isolation is degraded: agent shells, tools and file tools run with the server's identity and may read its keys, config and database credentials.",
          )}
        </span>
        {isolationDegradedReason && (
          <>
            <button
              type="button"
              aria-expanded={showDegradedDetail}
              aria-controls="isolation-degraded-detail"
              className="inline-flex min-h-6 items-center rounded px-1.5 font-medium underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setShowDegradedDetail((prev) => !prev)}
            >
              {t("Details")}
            </button>
            {showDegradedDetail && (
              <p
                id="isolation-degraded-detail"
                className="w-full text-center font-mono text-xs break-all text-destructive/90"
              >
                {isolationDegradedReason}
              </p>
            )}
          </>
        )}
      </div>
    ) : null;

  const updateBanner = showUpdate ? (
    <div
      role="status"
      aria-live="polite"
      className="flex shrink-0 items-center justify-center gap-2 border-b bg-muted/50 px-4 py-1 text-xs"
    >
      <a
        href={RELEASES_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {t("ARTEX {version} is available. See the release notes.", { version: latestVersion })}
        <span className="sr-only"> ({t("opens in a new tab")})</span>
      </a>
      <button
        type="button"
        aria-label={t("Dismiss update notice")}
        className="inline-flex size-6 min-h-6 min-w-6 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => {
          setLocalStorageValue(UPDATE_DISMISSED_KEY, latestVersion);
          setDismissedVersion(latestVersion);
        }}
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  ) : null;

  return (
    <>
      {isolationBanner}
      <TargetGatePostureBanner />
      {updateBanner}
      {fullBleed ? (
        children
      ) : (
        <div className="relative min-h-0 min-w-0 flex-1 overflow-x-hidden p-4 has-data-[content-padding=false]:p-0 md:p-6 md:has-data-[content-padding=false]:p-0">
          {needsFloatingTrigger && (
            <SidebarTrigger className="fixed top-3 left-3 z-40 size-9 border bg-background/90 shadow-sm backdrop-blur-sm hover:bg-accent hover:text-accent-foreground" />
          )}
          {children}
        </div>
      )}
    </>
  );
}
