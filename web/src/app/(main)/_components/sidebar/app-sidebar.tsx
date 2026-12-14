"use client";

import Link from "next/link";

import { useShallow } from "zustand/react/shallow";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { APP_CONFIG } from "@/config/app-config";
import { useCurrentUser } from "@/hooks/use-current-user";
import { sidebarItems } from "@/navigation/sidebar/sidebar-items";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

import { CompanySwitcher } from "./company-switcher";
import { LanguageSwitcher } from "./language-switcher";
import { LayoutControls } from "./layout-controls";
import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";
import { SearchDialog } from "./search-dialog";
import { ThemeSwitcher } from "./theme-switcher";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const currentUser = useCurrentUser();
  const { sidebarVariant, sidebarCollapsible, isSynced } = usePreferencesStore(
    useShallow((s) => ({
      sidebarVariant: s.sidebarVariant,
      sidebarCollapsible: s.sidebarCollapsible,
      isSynced: s.isSynced,
    })),
  );

  const variant = isSynced ? sidebarVariant : props.variant;
  const collapsible = isSynced ? sidebarCollapsible : props.collapsible;

  return (
    <Sidebar {...props} variant={variant} collapsible={collapsible}>
      <SidebarHeader className="gap-2">
        <SidebarMenu>
          <SidebarMenuItem className="flex items-center gap-1">
            <SidebarMenuButton size="lg" asChild className="flex-1">
              <Link prefetch={false} href="/function/tasks">
                <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg border border-sidebar-border/70 bg-sidebar-accent/60">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <picture className="contents">
                    <source srcSet="/logo.webp" type="image/webp" />
                    <img src="/logo.png" alt="ARTEX" width={24} height={24} className="size-6 object-contain" />
                  </picture>
                </div>
                <span className="truncate font-semibold text-sm tracking-tight">{APP_CONFIG.name}</span>
              </Link>
            </SidebarMenuButton>
            <SidebarTrigger className="size-8 shrink-0 text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:hidden" />
          </SidebarMenuItem>
          <SidebarMenuItem className="hidden justify-center group-data-[collapsible=icon]:flex">
            <SidebarTrigger className="size-8 text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" />
          </SidebarMenuItem>
        </SidebarMenu>
        <CompanySwitcher />
        <SearchDialog />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={sidebarItems} />
      </SidebarContent>
      <SidebarFooter className="gap-1.5">
        <div className="flex items-center justify-between gap-1 rounded-lg border border-sidebar-border/60 bg-sidebar-accent/35 px-1.5 py-1 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0">
          <LanguageSwitcher />
          <div className="flex items-center gap-1 group-data-[collapsible=icon]:flex-col">
            <ThemeSwitcher />
            <LayoutControls />
          </div>
        </div>
        <NavUser user={currentUser} />
      </SidebarFooter>
    </Sidebar>
  );
}
