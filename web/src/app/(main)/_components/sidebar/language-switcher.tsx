"use client";

import { Globe } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSidebar } from "@/components/ui/sidebar";
import { getLocaleMeta, LOCALES, type Locale, locale, setLocale, t } from "@/i18n";

export function LanguageSwitcher() {
  const { isMobile } = useSidebar();
  const active = getLocaleMeta(locale);

  const label = t("Language: {language}. Change language", {
    language: active.label,
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-label={label}
          className="tactile-press h-8 min-w-8 gap-1.5 px-2 font-medium font-mono text-sidebar-foreground/75 text-xs tracking-wide hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:px-0"
        >
          <Globe className="size-3.5 shrink-0" aria-hidden="true" />
          <span aria-hidden="true" className="group-data-[collapsible=icon]:hidden">
            {active.short}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={isMobile ? "top" : "right"}
        align={isMobile ? "start" : "end"}
        sideOffset={8}
        collisionPadding={8}
        className="min-w-44 rounded-lg"
      >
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
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
