"use client";

import type { ReactNode } from "react";
import * as React from "react";

import { AppSidebar } from "@/app/(main)/_components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { WelcomeTour } from "@/components/welcome-tour";
import { auth } from "@/lib/auth";
import { getClientCookie } from "@/lib/cookie.client";
import {
  SIDEBAR_COLLAPSIBLE_VALUES,
  SIDEBAR_VARIANT_VALUES,
  type SidebarCollapsible,
  type SidebarVariant,
} from "@/lib/preferences/layout";
import { PREFERENCE_DEFAULTS } from "@/lib/preferences/preferences-config";
import { cn } from "@/lib/utils";

import { MainContent } from "./_components/main-content";

// Reads a layout-critical preference from the browser cookie (falls back to the
// default during static-export prerender where document is unavailable). Kept
// fully client-side so the app can be statically exported — no Server Actions /
// next/headers.
function readPref<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  if (typeof document === "undefined") return fallback;
  const value = getClientCookie(key);
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  // Client-side auth gate — replaces the Next proxy/middleware that static export
  // disables. No token → bounce to /login; render nothing until confirmed so no
  // protected UI (or its API calls) flashes for a logged-out visitor.
  const [authed, setAuthed] = React.useState(false);
  React.useEffect(() => {
    if (auth.getToken()) {
      setAuthed(true);
    } else {
      // When the client-side guard sees a logged-out state, the cookie must be cleared too: otherwise proxy.ts, going
      // by "cookie exists" alone, would bounce us from /login back to the main UI and ping-pong with this guard
      // in an infinite redirect → blank screen (triggered when cookie and localStorage disagree).
      auth.clearToken();
      window.location.replace("/login");
    }
  }, []);

  const [initialPrefs] = React.useState(() => ({
    defaultOpen: typeof document === "undefined" ? true : getClientCookie("sidebar_state") !== "false",
    variant: readPref<SidebarVariant>("sidebar_variant", SIDEBAR_VARIANT_VALUES, PREFERENCE_DEFAULTS.sidebar_variant),
    collapsible: readPref<SidebarCollapsible>(
      "sidebar_collapsible",
      SIDEBAR_COLLAPSIBLE_VALUES,
      PREFERENCE_DEFAULTS.sidebar_collapsible,
    ),
  }));

  if (!authed) return null;

  return (
    <SidebarProvider
      defaultOpen={initialPrefs.defaultOpen}
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 68)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant={initialPrefs.variant} collapsible={initialPrefs.collapsible} />
      <SidebarInset
        className={cn(
          "[html[data-content-layout=centered]_&>*]:mx-auto",
          "[html[data-content-layout=centered]_&>*]:w-full",
          "[html[data-content-layout=centered]_&>*]:max-w-screen-2xl",
          "peer-data-[variant=inset]:border",
          "min-w-0 overflow-x-clip",
        )}
      >
        <MainContent>{children}</MainContent>
        <WelcomeTour />
      </SidebarInset>
    </SidebarProvider>
  );
}
