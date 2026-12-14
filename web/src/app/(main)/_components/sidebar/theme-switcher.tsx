"use client";

import { useState } from "react";

import { Monitor, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { t } from "@/i18n";
import { persistPreference } from "@/lib/preferences/preferences-storage";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

const THEME_CYCLE = ["light", "dark", "system"] as const;

export function ThemeSwitcher() {
  const themeMode = usePreferencesStore((s) => s.themeMode);
  const setThemeMode = usePreferencesStore((s) => s.setThemeMode);
  const [interacted, setInteracted] = useState(false);

  const themeLabels: Record<(typeof THEME_CYCLE)[number], string> = {
    light: t("Light"),
    dark: t("Dark"),
    system: t("System"),
  };

  const currentIndex = THEME_CYCLE.indexOf(themeMode);
  const nextTheme = THEME_CYCLE[(currentIndex + 1) % THEME_CYCLE.length];

  const cycleTheme = () => {
    setInteracted(true);
    setThemeMode(nextTheme);
    void persistPreference("theme_mode", nextTheme);
  };

  const label = t("Theme: {current}. Switch to {next}", {
    current: themeLabels[themeMode] ?? themeMode,
    next: themeLabels[nextTheme] ?? nextTheme,
  });

  const iconMotion = interacted ? "tactile-icon-enter" : "";

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={cycleTheme}
      aria-label={label}
      className="tactile-press size-8 text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
    >
      {/* Current state icons (consistent across all 3 modes) */}
      <Sun aria-hidden="true" className={`${iconMotion} hidden size-4 [html[data-theme-mode=light]_&]:block`} />
      <Moon aria-hidden="true" className={`${iconMotion} hidden size-4 [html[data-theme-mode=dark]_&]:block`} />
      <Monitor aria-hidden="true" className={`${iconMotion} hidden size-4 [html[data-theme-mode=system]_&]:block`} />
    </Button>
  );
}
