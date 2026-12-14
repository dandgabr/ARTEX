"use client";

import { Monitor, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { t } from "@/i18n";
import { persistPreference } from "@/lib/preferences/preferences-storage";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

const THEME_CYCLE = ["light", "dark", "system"] as const;

const THEME_LABELS: Record<(typeof THEME_CYCLE)[number], string> = {
  light: t("Light"),
  dark: t("Dark"),
  system: t("System"),
};

export function ThemeSwitcher() {
  const themeMode = usePreferencesStore((s) => s.themeMode);
  const setThemeMode = usePreferencesStore((s) => s.setThemeMode);

  const currentIndex = THEME_CYCLE.indexOf(themeMode);
  const nextTheme = THEME_CYCLE[(currentIndex + 1) % THEME_CYCLE.length];

  const cycleTheme = () => {
    setThemeMode(nextTheme);
    void persistPreference("theme_mode", nextTheme);
  };

  const label = t("Theme: {current}. Switch to {next}", {
    current: THEME_LABELS[themeMode] ?? themeMode,
    next: THEME_LABELS[nextTheme] ?? nextTheme,
  });

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={cycleTheme}
      aria-label={label}
      title={label}
      className="tactile-press size-8 text-muted-foreground hover:text-foreground"
    >
      {/* Current state icons (consistent across all 3 modes) */}
      <Sun aria-hidden="true" className="tactile-icon-enter hidden size-4 [html[data-theme-mode=light]_&]:block" />
      <Moon aria-hidden="true" className="tactile-icon-enter hidden size-4 [html[data-theme-mode=dark]_&]:block" />
      <Monitor aria-hidden="true" className="tactile-icon-enter hidden size-4 [html[data-theme-mode=system]_&]:block" />
    </Button>
  );
}
