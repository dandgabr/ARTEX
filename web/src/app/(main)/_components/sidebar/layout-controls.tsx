"use client";

import { type ReactNode, useId, useState } from "react";

import { Settings } from "lucide-react";
import { toast } from "sonner";
import { useShallow } from "zustand/react/shallow";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSidebar } from "@/components/ui/sidebar";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useServerHealth } from "@/hooks/use-server-health";
import { LOCALES, type Locale, locale, setLocale, t } from "@/i18n";
import { type FontKey, fontOptions } from "@/lib/fonts/registry";
import type { ContentLayout, NavbarStyle, SidebarCollapsible, SidebarVariant } from "@/lib/preferences/layout";
import {
  applyContentLayout,
  applyFont,
  applyNavbarStyle,
  applySidebarCollapsible,
  applySidebarVariant,
} from "@/lib/preferences/layout-utils";
import { PREFERENCE_DEFAULTS } from "@/lib/preferences/preferences-config";
import { persistPreference } from "@/lib/preferences/preferences-storage";
import { THEME_PRESET_OPTIONS, type ThemeMode, type ThemePreset } from "@/lib/preferences/theme";
import { applyThemePreset } from "@/lib/preferences/theme-utils";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

function LayoutControlsBody({ titleId, descId }: { readonly titleId: string; readonly descId: string }) {
  const id = useId();
  const { version } = useServerHealth();
  const {
    themeMode,
    resolvedThemeMode,
    setThemeMode,
    themePreset,
    setThemePreset,
    contentLayout,
    setContentLayout,
    navbarStyle,
    setNavbarStyle,
    variant,
    setSidebarVariant,
    collapsible,
    setSidebarCollapsible,
    font,
    setFont,
  } = usePreferencesStore(
    useShallow((s) => ({
      themeMode: s.themeMode,
      resolvedThemeMode: s.resolvedThemeMode,
      setThemeMode: s.setThemeMode,
      themePreset: s.themePreset,
      setThemePreset: s.setThemePreset,
      contentLayout: s.contentLayout,
      setContentLayout: s.setContentLayout,
      navbarStyle: s.navbarStyle,
      setNavbarStyle: s.setNavbarStyle,
      variant: s.sidebarVariant,
      setSidebarVariant: s.setSidebarVariant,
      collapsible: s.sidebarCollapsible,
      setSidebarCollapsible: s.setSidebarCollapsible,
      font: s.font,
      setFont: s.setFont,
    })),
  );

  const onThemePresetChange = (preset: ThemePreset) => {
    applyThemePreset(preset);
    setThemePreset(preset);
    void persistPreference("theme_preset", preset);
  };

  const onThemeModeChange = (mode: ThemeMode | "") => {
    if (!mode) return;
    setThemeMode(mode);
    void persistPreference("theme_mode", mode);
  };

  const onContentLayoutChange = (layout: ContentLayout | "") => {
    if (!layout) return;
    applyContentLayout(layout);
    setContentLayout(layout);
    void persistPreference("content_layout", layout);
  };

  const onNavbarStyleChange = (style: NavbarStyle | "") => {
    if (!style) return;
    applyNavbarStyle(style);
    setNavbarStyle(style);
    void persistPreference("navbar_style", style);
  };

  const onSidebarStyleChange = (value: SidebarVariant | "") => {
    if (!value) return;
    setSidebarVariant(value);
    applySidebarVariant(value);
    void persistPreference("sidebar_variant", value);
  };

  const onSidebarCollapseModeChange = (value: SidebarCollapsible | "") => {
    if (!value) return;
    setSidebarCollapsible(value);
    applySidebarCollapsible(value);
    void persistPreference("sidebar_collapsible", value);
  };

  const onFontChange = (value: FontKey | "") => {
    if (!value) return;
    applyFont(value);
    setFont(value);
    void persistPreference("font", value);
  };

  const handleRestore = () => {
    onThemePresetChange(PREFERENCE_DEFAULTS.theme_preset);
    onThemeModeChange(PREFERENCE_DEFAULTS.theme_mode);
    onContentLayoutChange(PREFERENCE_DEFAULTS.content_layout);
    onNavbarStyleChange(PREFERENCE_DEFAULTS.navbar_style);
    onSidebarStyleChange(PREFERENCE_DEFAULTS.sidebar_variant);
    onSidebarCollapseModeChange(PREFERENCE_DEFAULTS.sidebar_collapsible);
    onFontChange(PREFERENCE_DEFAULTS.font);
    toast.success(t("Preferences restored to defaults"));
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="space-y-1.5">
        <h4 id={titleId} className="font-medium text-sm leading-none">
          {t("Preferences")}
        </h4>
        <p id={descId} className="text-muted-foreground text-xs">
          {t("Customize your dashboard layout preferences.")}
        </p>
      </div>
      <div className="space-y-3 **:data-[slot=toggle-group]:w-full **:data-[slot=toggle-group-item]:flex-1 **:data-[slot=toggle-group-item]:text-xs">
        <div className="space-y-1">
          <Label id={`${id}-lang-label`} htmlFor={`${id}-lang`} className="font-medium text-xs">
            {t("Language")}
          </Label>
          <Select value={locale} onValueChange={(v: string) => v && setLocale(v as Locale)}>
            <SelectTrigger id={`${id}-lang`} size="sm" className="w-full text-xs" aria-labelledby={`${id}-lang-label`}>
              <SelectValue placeholder={t("Language")} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {LOCALES.map((l) => (
                  <SelectItem key={l.code} className="text-xs" value={l.code}>
                    <span lang={l.code}>{l.label}</span>
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label id={`${id}-preset-label`} htmlFor={`${id}-preset`} className="font-medium text-xs">
            {t("Theme Preset")}
          </Label>
          <Select value={themePreset} onValueChange={onThemePresetChange}>
            <SelectTrigger
              id={`${id}-preset`}
              size="sm"
              className="w-full text-xs"
              aria-labelledby={`${id}-preset-label`}
            >
              <SelectValue placeholder={t("Preset")} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {THEME_PRESET_OPTIONS.map((preset) => (
                  <SelectItem key={preset.value} className="text-xs" value={preset.value}>
                    <span
                      aria-hidden="true"
                      className="size-2.5 rounded-full"
                      style={{
                        backgroundColor:
                          (resolvedThemeMode ?? "light") === "dark" ? preset.primary.dark : preset.primary.light,
                      }}
                    />
                    {preset.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label id={`${id}-font-label`} htmlFor={`${id}-font`} className="font-medium text-xs">
            {t("Fonts")}
          </Label>
          <Select value={font} onValueChange={onFontChange}>
            <SelectTrigger id={`${id}-font`} size="sm" className="w-full text-xs" aria-labelledby={`${id}-font-label`}>
              <SelectValue placeholder={t("Select font")} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {fontOptions.map((item) => (
                  <SelectItem key={item.key} className="text-xs" value={item.key}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <Label asChild className="font-medium text-xs">
            <span id={`${id}-theme-label`}>{t("Theme Mode")}</span>
          </Label>
          <ToggleGroup
            size="sm"
            spacing={0}
            variant="outline"
            type="single"
            value={themeMode}
            onValueChange={onThemeModeChange}
            aria-labelledby={`${id}-theme-label`}
          >
            <ToggleGroupItem value="light" aria-label={t("Light")}>
              {t("Light")}
            </ToggleGroupItem>
            <ToggleGroupItem value="dark" aria-label={t("Dark")}>
              {t("Dark")}
            </ToggleGroupItem>
            <ToggleGroupItem value="system" aria-label={t("System")}>
              {t("System")}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        <div className="space-y-1">
          <Label asChild className="font-medium text-xs">
            <span id={`${id}-layout-label`}>{t("Page Layout")}</span>
          </Label>
          <ToggleGroup
            size="sm"
            spacing={0}
            variant="outline"
            type="single"
            value={contentLayout}
            onValueChange={onContentLayoutChange}
            aria-labelledby={`${id}-layout-label`}
          >
            <ToggleGroupItem value="centered" aria-label={t("Centered")}>
              {t("Centered")}
            </ToggleGroupItem>
            <ToggleGroupItem value="full-width" aria-label={t("Full Width")}>
              {t("Full Width")}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        <div className="space-y-1">
          <Label asChild className="font-medium text-xs">
            <span id={`${id}-navbar-label`}>{t("Navbar Behavior")}</span>
          </Label>
          <ToggleGroup
            size="sm"
            spacing={0}
            variant="outline"
            type="single"
            value={navbarStyle}
            onValueChange={onNavbarStyleChange}
            aria-labelledby={`${id}-navbar-label`}
          >
            <ToggleGroupItem value="sticky" aria-label={t("Sticky")}>
              {t("Sticky")}
            </ToggleGroupItem>
            <ToggleGroupItem value="scroll" aria-label={t("Scroll")}>
              {t("Scroll")}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        <div className="space-y-1">
          <Label asChild className="font-medium text-xs">
            <span id={`${id}-sidebar-style-label`}>{t("Sidebar Style")}</span>
          </Label>
          <ToggleGroup
            size="sm"
            spacing={0}
            variant="outline"
            type="single"
            value={variant}
            onValueChange={onSidebarStyleChange}
            aria-labelledby={`${id}-sidebar-style-label`}
          >
            <ToggleGroupItem value="inset" aria-label={t("Inset")}>
              {t("Inset")}
            </ToggleGroupItem>
            <ToggleGroupItem value="sidebar" aria-label={t("Sidebar")}>
              {t("Sidebar")}
            </ToggleGroupItem>
            <ToggleGroupItem value="floating" aria-label={t("Floating")}>
              {t("Floating")}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        <div className="space-y-1">
          <Label asChild className="font-medium text-xs">
            <span id={`${id}-sidebar-collapse-label`}>{t("Sidebar Collapse Mode")}</span>
          </Label>
          <ToggleGroup
            size="sm"
            spacing={0}
            variant="outline"
            type="single"
            value={collapsible}
            onValueChange={onSidebarCollapseModeChange}
            aria-labelledby={`${id}-sidebar-collapse-label`}
          >
            <ToggleGroupItem value="icon" aria-label={t("Icon")}>
              {t("Icon")}
            </ToggleGroupItem>
            <ToggleGroupItem value="offcanvas" aria-label={t("OffCanvas")}>
              {t("OffCanvas")}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        <Button type="button" size="sm" variant="outline" className="w-full text-xs" onClick={handleRestore}>
          {t("Restore Defaults")}
        </Button>
      </div>
      {version && (
        <p className="border-t pt-3 text-center font-medium text-muted-foreground text-xs tabular-nums">
          {t("Version · {version}", { version })}
        </p>
      )}
    </div>
  );
}

// The preferences panel. Supports both standalone trigger mode (sidebar gear
// button when no children are passed) and anchored controlled mode (opened by
// the sidebar profile menu with the profile button as anchor).
export function LayoutControls({
  open,
  onOpenChange,
  side,
  children,
}: {
  readonly open?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly side?: "right" | "top";
  readonly children?: ReactNode;
} = {}) {
  const { isMobile } = useSidebar();
  const [internalOpen, setInternalOpen] = useState(false);
  const titleId = useId();
  const descId = useId();
  const isControlled = open !== undefined;
  const resolvedOpen = isControlled ? open : internalOpen;
  const handleOpenChange = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const hasAnchor = children !== undefined;
  const resolvedSide = side ?? (isMobile ? "top" : "right");

  return (
    <Popover open={resolvedOpen} onOpenChange={handleOpenChange}>
      {hasAnchor ? (
        <PopoverAnchor asChild>{children}</PopoverAnchor>
      ) : (
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("Preferences")}
            title={t("Preferences")}
            className="group tactile-press size-8 text-muted-foreground hover:text-foreground"
          >
            <Settings
              aria-hidden="true"
              className="size-4 transition-transform duration-[var(--motion-layout)] ease-[var(--ease-enter)] group-data-[state=open]:rotate-45"
            />
          </Button>
        </PopoverTrigger>
      )}
      <PopoverContent
        side={resolvedSide}
        align="end"
        sideOffset={hasAnchor ? 16 : 8}
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="max-h-[calc(100svh-1rem)] w-72 overflow-y-auto sm:w-80"
      >
        {resolvedOpen ? <LayoutControlsBody titleId={titleId} descId={descId} /> : null}
      </PopoverContent>
    </Popover>
  );
}
