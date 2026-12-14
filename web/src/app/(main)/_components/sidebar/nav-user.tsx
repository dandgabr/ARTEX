"use client";

import * as React from "react";

import { EllipsisVertical, Globe, KeyRound, LogOut, Monitor, Moon, Settings, Sun, UserRound } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import { getLocaleMeta, LOCALES, type Locale, locale, setLocale, t } from "@/i18n";
import { signOut } from "@/lib/api-fetch";
import { persistPreference } from "@/lib/preferences/preferences-storage";
import type { ThemeMode } from "@/lib/preferences/theme";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

import { ChangePasswordDialog } from "./change-password-dialog";
import { LayoutControls } from "./layout-controls";

const THEME_MODES = [
  { value: "light", label: t("Light"), icon: Sun },
  { value: "dark", label: t("Dark"), icon: Moon },
  { value: "system", label: t("System"), icon: Monitor },
] as const;

export function NavUser({
  user,
}: {
  readonly user: {
    readonly name: string;
    readonly email: string;
    readonly avatar: string;
  };
}) {
  const { isMobile } = useSidebar();
  const [pwOpen, setPwOpen] = React.useState(false);
  const [prefsOpen, setPrefsOpen] = React.useState(false);
  // Set by the Preferences item. The panel opens only once the menu has closed
  // (onCloseAutoFocus): opened earlier, the menu's own closing click and focus
  // return count as an interaction outside the panel and close it again.
  const openingPrefs = React.useRef(false);
  const themeMode = usePreferencesStore((s) => s.themeMode);
  const setThemeMode = usePreferencesStore((s) => s.setThemeMode);
  const activeLocale = getLocaleMeta(locale);

  function handleThemeMode(value: string) {
    const mode = value as ThemeMode;
    setThemeMode(mode);
    void persistPreference("theme_mode", mode);
  }

  function handleLogout() {
    // Revokes the session, clears the token and cookie, then a hard navigation
    // to /login so the route guard reads the cleared cookie.
    void signOut();
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <LayoutControls open={prefsOpen} onOpenChange={setPrefsOpen} side={isMobile ? "top" : "right"}>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src={user.avatar || undefined} alt={user.name} />
                  <AvatarFallback className="rounded-lg">
                    <UserRound className="size-4" aria-hidden="true" />
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="truncate text-muted-foreground text-xs">{user.email}</span>
                </div>
                <span
                  aria-hidden="true"
                  className="rounded-md border border-sidebar-border bg-sidebar-accent/60 px-1.5 py-0.5 font-mono font-medium text-muted-foreground text-xs group-data-[collapsible=icon]:hidden"
                >
                  {activeLocale.short}
                </span>
                <EllipsisVertical className="ml-auto size-4" aria-hidden="true" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
          </LayoutControls>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
            onCloseAutoFocus={(e) => {
              if (openingPrefs.current) {
                e.preventDefault();
                openingPrefs.current = false;
                setPrefsOpen(true);
              }
            }}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src={user.avatar || undefined} alt={user.name} />
                  <AvatarFallback className="rounded-lg">
                    <UserRound className="size-4" aria-hidden="true" />
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="truncate text-muted-foreground text-xs">{user.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => {
                openingPrefs.current = true;
              }}
            >
              <Settings aria-hidden="true" />
              {t("Preferences")}
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Globe aria-hidden="true" />
                <span>{t("Language")}</span>
                <span aria-hidden="true" className="ml-auto font-mono text-muted-foreground text-xs">
                  {activeLocale.short}
                </span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="min-w-44 rounded-lg">
                <DropdownMenuRadioGroup value={locale} onValueChange={(next) => setLocale(next as Locale)}>
                  {LOCALES.map((item) => (
                    <DropdownMenuRadioItem key={item.code} value={item.code} className="justify-between gap-3">
                      <span lang={item.code}>{item.label}</span>
                      <span aria-hidden="true" className="font-mono text-muted-foreground text-xs">
                        {item.short}
                      </span>
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-muted-foreground text-xs">{t("Theme Mode")}</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={themeMode} onValueChange={handleThemeMode}>
              {THEME_MODES.map(({ value, label, icon: Icon }) => (
                <DropdownMenuRadioItem key={value} value={value}>
                  <Icon aria-hidden="true" />
                  {label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setPwOpen(true)}>
              <KeyRound aria-hidden="true" />
              {t("Change password")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={handleLogout} className="text-destructive focus:text-destructive">
              <LogOut aria-hidden="true" />
              {t("Sign out")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
      <ChangePasswordDialog open={pwOpen} onOpenChange={setPwOpen} />
    </SidebarMenu>
  );
}
