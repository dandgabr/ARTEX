"use client";

import * as React from "react";

import { useRouter } from "next/navigation";

import { BookOpen, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { useSidebar } from "@/components/ui/sidebar";
import { t } from "@/i18n";
import { HELP_TOPICS } from "@/lib/help-docs";
import type { NavMainItem } from "@/navigation/sidebar/sidebar-items";
import { sidebarItems } from "@/navigation/sidebar/sidebar-items";

type SearchItem = {
  id: string;
  group: string;
  label: string;
  url: string;
  keywords?: string;
  icon?: NavMainItem["icon"];
  disabled?: boolean;
  newTab?: boolean;
};

const sidebarGroupLabels = new Set(sidebarItems.flatMap((group) => (group.label ? [group.label] : [])));

function getSubItemGroup(groupLabel: string | undefined, itemTitle: string) {
  return sidebarGroupLabels.has(itemTitle) ? (groupLabel ?? t("Other")) : itemTitle;
}

const searchItems: SearchItem[] = sidebarItems.flatMap((group) =>
  group.items.flatMap((item) => {
    if (item.subItems) {
      return item.subItems.map((sub) => ({
        id: sub.id,
        group: getSubItemGroup(group.label, item.title),
        label: sub.title,
        url: sub.url,
        icon: item.icon,
        disabled: sub.disabled,
        newTab: sub.newTab,
      }));
    }
    return [
      {
        id: item.id,
        group: group.label ?? t("Other"),
        label: item.title,
        url: item.url,
        icon: item.icon,
        disabled: item.disabled,
        newTab: item.newTab,
      },
    ];
  }),
);

const helpSearchItems: SearchItem[] = HELP_TOPICS.map((topic) => ({
  id: `help-${topic.id}`,
  group: t("Help Center"),
  label: t(topic.titleKey),
  url: `/help?topic=${topic.id}`,
  keywords: `${topic.titleKey} ${t(topic.summaryKey)} ${topic.summaryKey} ${topic.keywords.join(" ")}`,
  icon: BookOpen,
}));

function getAvailableItems(items: SearchItem[]) {
  return items.filter((item) => !item.disabled && !item.url.includes("coming-soon"));
}

const recommendations = getAvailableItems(searchItems);
const allSearchItems = [...searchItems, ...helpSearchItems];

function groupBy(items: SearchItem[]) {
  const groups = [...new Set(items.map((item) => item.group))];
  return groups.map((group) => ({
    group,
    items: items.filter((item) => item.group === group),
  }));
}

export function SearchDialog() {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [isMac, setIsMac] = React.useState(false);
  const { setOpenMobile } = useSidebar();
  const router = useRouter();

  const groupedSearchItems = React.useMemo(() => groupBy(allSearchItems), []);
  const groupedRecommendations = React.useMemo(() => groupBy(recommendations), []);

  React.useEffect(() => {
    const platform =
      (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
      navigator.platform ??
      "";
    setIsMac(/Mac|iPhone|iPad|iPod/i.test(platform));
  }, []);

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "j" && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    if (!value) setQuery("");
  };

  const handleSelect = (item: SearchItem) => {
    if (item.disabled) return;
    handleOpenChange(false);
    setOpenMobile(false);
    if (item.newTab) {
      window.open(item.url, "_blank", "noopener,noreferrer");
    } else {
      router.push(item.url);
    }
  };

  const shortcutLabel = isMac ? "⌘J" : "Ctrl+J";

  const renderGroups = (groups: { group: string; items: SearchItem[] }[]) =>
    groups.map(({ group, items: groupItems }, index) => (
      <React.Fragment key={group}>
        {index > 0 && <CommandSeparator />}
        <CommandGroup heading={group}>
          {groupItems.map((item) => (
            <CommandItem
              disabled={item.disabled}
              key={`${group}-${item.id}`}
              value={item.keywords ? `${item.group} ${item.label} ${item.keywords}` : `${item.group} ${item.label}`}
              onSelect={() => handleSelect(item)}
            >
              <span className="flex min-w-0 items-center gap-2">
                {item.icon && <item.icon aria-hidden="true" />}
                <span className="truncate">{item.label}</span>
              </span>
            </CommandItem>
          ))}
        </CommandGroup>
      </React.Fragment>
    ));

  return (
    <>
      <Button
        onClick={() => handleOpenChange(true)}
        variant="outline"
        size="sm"
        aria-label={t("Search")}
        title={`${t("Search")} (${shortcutLabel})`}
        aria-keyshortcuts="Control+J Meta+J"
        className="tactile-press h-8 w-full justify-between gap-2 border-sidebar-border/70 bg-sidebar-accent/35 px-2.5 font-normal text-sidebar-foreground/75 text-xs hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
      >
        <span className="flex min-w-0 items-center gap-2">
          <Search className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate group-data-[collapsible=icon]:hidden">{t("Search")}</span>
        </span>
        <kbd className="hidden h-5 select-none items-center gap-0.5 rounded border bg-muted px-1.5 font-medium font-mono text-xs group-data-[collapsible=icon]:hidden sm:inline-flex">
          {shortcutLabel}
        </kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={handleOpenChange}>
        <Command>
          <CommandInput placeholder={t("Jump to page or section…")} value={query} onValueChange={setQuery} />
          <CommandList>
            <CommandEmpty>{t("No results found.")}</CommandEmpty>
            {query ? renderGroups(groupedSearchItems) : renderGroups(groupedRecommendations)}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
