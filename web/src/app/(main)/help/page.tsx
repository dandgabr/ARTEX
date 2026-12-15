"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Home,
  LifeBuoy,
  List,
  PanelLeft,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import { HelpHub } from "@/components/help/help-hub";
import { HelpMarkdown } from "@/components/help/help-markdown";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useSidebar } from "@/components/ui/sidebar";
import { locale, t } from "@/i18n";
import { fetchStaticDoc } from "@/lib/api-fetch";
import {
  docFallbackPath,
  docPath,
  extractHeadings,
  getAdjacentTopics,
  getCategory,
  getTopicsByCategory,
  HELP_CATEGORIES,
  type HelpCategoryId,
  type HelpHeading,
  type HelpTopic,
  type HelpTopicKind,
  isHtmlResponse,
  resolveTopic,
  searchHelpTopics,
  stripEnShaMarker,
} from "@/lib/help-docs";
import { cn } from "@/lib/utils";

type DocState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ready"; content: string; translated: boolean }
  | { kind: "error" };

const KIND_LABEL_KEY: Record<HelpTopicKind, string> = {
  tutorial: "Tutorial",
  "how-to": "Guide",
  reference: "Reference",
  explanation: "Concept",
};

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  return target.isContentEditable;
}

// useSearchParams must sit under a Suspense boundary for static export.
export default function HelpPage() {
  return (
    <React.Suspense fallback={null}>
      <HelpContent />
    </React.Suspense>
  );
}

function HelpNavTree({
  activeTopicId,
  query,
  onQueryChange,
  showSearch,
  filteredIds,
  openCategories,
  onToggleCategory,
  onSelectHome,
  onSelectTopic,
  searchInputRef,
  mobile = false,
}: {
  activeTopicId?: string;
  query: string;
  onQueryChange: (next: string) => void;
  showSearch: boolean;
  filteredIds: Set<string>;
  openCategories: Record<HelpCategoryId, boolean>;
  onToggleCategory: (id: HelpCategoryId) => void;
  onSelectHome: () => void;
  onSelectTopic: (topicId: string) => void;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
  mobile?: boolean;
}) {
  const searching = query.trim().length > 0;

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={onSelectHome}
        aria-current={!activeTopicId ? "page" : undefined}
        className={cn(
          "flex w-full items-center gap-2 rounded-md px-2.5 text-left font-medium text-sm transition-colors",
          mobile ? "min-h-11 py-2" : "py-1.5",
          !activeTopicId
            ? "bg-accent text-accent-foreground"
            : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        )}
      >
        <Home className="size-4 shrink-0" aria-hidden="true" />
        <span>{t("Help Home")}</span>
      </button>

      {showSearch && (
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            ref={searchInputRef}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.preventDefault();
                onQueryChange("");
              }
            }}
            placeholder={t("Filter topics…")}
            aria-label={t("Search help topics")}
            className="h-8 pr-8 pl-8 text-xs"
          />
          {query ? (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label={t("Clear search")}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          ) : (
            <Kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 text-[10px] sm:inline-flex">
              /
            </Kbd>
          )}
        </div>
      )}

      <nav aria-label={t("Help topics")} className="space-y-1">
        {HELP_CATEGORIES.map((category) => {
          const allTopics = getTopicsByCategory(category.id);
          const topics = searching ? allTopics.filter((item) => filteredIds.has(item.id)) : allTopics;
          if (searching && topics.length === 0) return null;

          const isOpen = searching ? true : Boolean(openCategories[category.id]);

          return (
            <Collapsible key={category.id} open={isOpen} onOpenChange={() => onToggleCategory(category.id)}>
              <CollapsibleTrigger
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-md px-2 text-left font-medium text-muted-foreground text-xs uppercase tracking-wide transition-colors hover:bg-accent/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  mobile ? "min-h-11 py-2" : "py-1.5",
                )}
              >
                <span className="truncate">{t(category.titleKey)}</span>
                {isOpen ? (
                  <ChevronDown className="size-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
                )}
              </CollapsibleTrigger>
              <CollapsibleContent className="artex-accordion">
                <ul className="mt-0.5 mb-2 ml-2 space-y-0.5 border-border/60 border-l pl-2.5">
                  {topics.map((item) => {
                    const active = item.id === activeTopicId;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          aria-current={active ? "page" : undefined}
                          onClick={() => onSelectTopic(item.id)}
                          className={cn(
                            "block w-full rounded-md px-2 text-left text-sm transition-colors",
                            mobile ? "min-h-11 py-2" : "py-1.5",
                            active
                              ? "bg-accent font-medium text-accent-foreground"
                              : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          )}
                        >
                          <span className="line-clamp-2">{t(item.titleKey)}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </CollapsibleContent>
            </Collapsible>
          );
        })}

        {searching && filteredIds.size === 0 && (
          <p className="px-2 py-4 text-muted-foreground text-xs">{t("No matching topics.")}</p>
        )}
      </nav>
    </div>
  );
}

function HelpToc({
  headings,
  activeHeadingId,
  onJump,
}: {
  headings: HelpHeading[];
  activeHeadingId: string;
  onJump: (id: string) => void;
}) {
  if (headings.length === 0) return null;
  return (
    <nav aria-label={t("On this page")} className="space-y-2">
      <div className="flex items-center gap-1.5 font-semibold text-muted-foreground text-xs uppercase tracking-wide">
        <List className="size-3.5" aria-hidden="true" />
        <span>{t("On this page")}</span>
      </div>
      <ul className="space-y-1 border-border/60 border-l pl-3 text-xs">
        {headings.map((h) => {
          const active = h.id === activeHeadingId;
          return (
            <li key={h.id} className={h.level === 3 ? "pl-2.5" : undefined}>
              <a
                href={`#${h.id}`}
                aria-current={active ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onJump(h.id);
                }}
                className={cn(
                  "block py-0.5 leading-snug transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active ? "font-medium text-primary" : "text-muted-foreground",
                )}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function HelpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isMobile, open: sidebarOpen } = useSidebar();

  const rawTopicParam = searchParams.get("topic");
  const topic: HelpTopic | undefined = useMemo(() => resolveTopic(rawTopicParam), [rawTopicParam]);

  const [state, setState] = useState<DocState>(() => (topic ? { kind: "loading" } : { kind: "idle" }));
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [activeHeadingId, setActiveHeadingId] = useState("");

  const [openCategories, setOpenCategories] = useState<Record<HelpCategoryId, boolean>>(() => {
    const initial = {} as Record<HelpCategoryId, boolean>;
    for (const c of HELP_CATEGORIES) {
      initial[c.id] = c.id === (topic?.categoryId ?? "getting-started");
    }
    return initial;
  });

  const articleHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const hubSearchRef = useRef<HTMLInputElement | null>(null);
  const navSearchRef = useRef<HTMLInputElement | null>(null);
  const pendingHashRef = useRef<string | undefined>(undefined);

  const filteredTopics = useMemo(() => searchHelpTopics(query, t), [query]);
  const filteredIds = useMemo(() => new Set(filteredTopics.map((item) => item.id)), [filteredTopics]);

  const headings = useMemo(() => (state.kind === "ready" ? extractHeadings(state.content) : []), [state]);

  // Keep the active topic's category expanded when navigating.
  useEffect(() => {
    if (!topic) return;
    setOpenCategories((prev) => (prev[topic.categoryId] ? prev : { ...prev, [topic.categoryId]: true }));
  }, [topic]);

  // Global `/` shortcut focuses whichever help search input is visible.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (isEditableTarget(e.target)) return;
      const target = topic ? navSearchRef.current : hubSearchRef.current;
      if (!target) return;
      e.preventDefault();
      target.focus();
      target.select();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [topic]);

  // Fetch localized markdown with English fallback and HTML-response guard.
  useEffect(() => {
    if (!topic || attempt < 0) {
      setState({ kind: "idle" });
      return;
    }
    let cancelled = false;
    setState({ kind: "loading" });

    void (async () => {
      try {
        const res = await fetchStaticDoc(docPath(topic.id, locale));
        if (res.ok) {
          const content = stripEnShaMarker(await res.text());
          if (!isHtmlResponse(res.headers.get("content-type"), content)) {
            if (!cancelled) setState({ kind: "ready", content, translated: true });
            return;
          }
        }
        if (locale !== "en") {
          const fallback = await fetchStaticDoc(docFallbackPath(topic.id));
          if (fallback.ok) {
            const content = stripEnShaMarker(await fallback.text());
            if (!isHtmlResponse(fallback.headers.get("content-type"), content)) {
              if (!cancelled) setState({ kind: "ready", content, translated: false });
              return;
            }
          }
        }
        if (!cancelled) setState({ kind: "error" });
      } catch {
        if (!cancelled) setState({ kind: "error" });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [topic, attempt]);

  // Scroll to hash or top + move focus to article H1 when a topic finishes loading.
  useEffect(() => {
    if (state.kind !== "ready" || !topic) return;
    const hash = pendingHashRef.current || (typeof window !== "undefined" ? window.location.hash.slice(1) : "");
    pendingHashRef.current = undefined;
    if (hash) {
      const el = document.getElementById(hash);
      if (el) {
        const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        setActiveHeadingId(hash);
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "auto" });
    articleHeadingRef.current?.focus({ preventScroll: true });
  }, [state.kind, topic]);

  // Track active section heading in the TOC.
  useEffect(() => {
    if (headings.length === 0) {
      setActiveHeadingId("");
      return;
    }
    setActiveHeadingId(headings[0].id);
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) {
          setActiveHeadingId(visible[0].target.id);
        }
      },
      { rootMargin: "-12% 0px -70% 0px", threshold: 0 },
    );

    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [headings]);

  const navigateHome = useCallback(() => {
    setMobileNavOpen(false);
    router.push("/help");
  }, [router]);

  const navigateTopic = useCallback(
    (topicId: string, hash?: string) => {
      const resolved = resolveTopic(topicId);
      if (!resolved) return;
      setMobileNavOpen(false);
      setMobileTocOpen(false);
      pendingHashRef.current = hash;
      const url = hash
        ? `/help?topic=${encodeURIComponent(resolved.id)}#${hash}`
        : `/help?topic=${encodeURIComponent(resolved.id)}`;
      router.push(url);
    },
    [router],
  );

  const jumpToHeading = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    setActiveHeadingId(id);
    setMobileTocOpen(false);
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${id}`);
  }, []);

  const toggleCategory = useCallback((id: HelpCategoryId) => {
    setOpenCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const activeCategory = topic ? getCategory(topic.categoryId) : undefined;
  const { prev: prevTopic, next: nextTopic } = topic ? getAdjacentTopics(topic.id) : {};
  const relatedTopics = useMemo(
    () => (topic?.relatedIds ?? []).map((id) => resolveTopic(id)).filter((item): item is HelpTopic => Boolean(item)),
    [topic],
  );

  // Leave room on the left when MainContent's floating SidebarTrigger (fixed top-3 left-3) is visible.
  const needsTriggerOffset = isMobile || !sidebarOpen;

  return (
    <div className="@container flex flex-1 flex-col gap-5 pb-10">
      {/* Compact mobile / collapsed-sidebar header bar */}
      <div
        className={cn(
          "flex items-center justify-between gap-3 border-border/60 border-b pb-3 lg:hidden",
          needsTriggerOffset && "pl-11",
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <LifeBuoy className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="truncate font-semibold text-sm">{t("Help Center")}</span>
        </div>
        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="min-h-9 shrink-0 gap-1.5">
              <PanelLeft className="size-4" aria-hidden="true" />
              <span>{t("Topics")}</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[86vw] max-w-xs overflow-y-auto p-4">
            <SheetHeader className="px-0 pb-2 text-left">
              <SheetTitle className="flex items-center gap-2 text-base">
                <LifeBuoy className="size-4 text-primary" aria-hidden="true" />
                {t("Help Center")}
              </SheetTitle>
            </SheetHeader>
            <HelpNavTree
              activeTopicId={topic?.id}
              query={query}
              onQueryChange={setQuery}
              showSearch={true}
              filteredIds={filteredIds}
              openCategories={openCategories}
              onToggleCategory={toggleCategory}
              onSelectHome={navigateHome}
              onSelectTopic={navigateTopic}
              mobile={true}
            />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main 2-to-3 column responsive layout */}
      <div className="flex flex-1 items-start gap-8">
        {/* Left desktop navigation */}
        <aside className="sticky top-6 hidden w-56 shrink-0 self-start lg:block xl:w-60">
          <div className="max-h-[calc(100vh-4rem)] overflow-y-auto pr-2">
            <HelpNavTree
              activeTopicId={topic?.id}
              query={query}
              onQueryChange={setQuery}
              showSearch={Boolean(topic)}
              filteredIds={filteredIds}
              openCategories={openCategories}
              onToggleCategory={toggleCategory}
              onSelectHome={navigateHome}
              onSelectTopic={navigateTopic}
              searchInputRef={navSearchRef}
            />
          </div>
        </aside>

        {/* Center reading column (editorial surface, no outer card box) */}
        <main className="min-w-0 flex-1">
          {!topic ? (
            <HelpHub
              query={query}
              onQueryChange={setQuery}
              filteredTopics={filteredTopics}
              onSelectTopic={navigateTopic}
              searchInputRef={hubSearchRef}
            />
          ) : (
            <article className="min-w-0 space-y-6">
              {/* Breadcrumb + metadata + single primary CTA */}
              <header className="space-y-3 border-border/60 border-b pb-5">
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink asChild>
                        <button type="button" onClick={navigateHome} className="hover:text-foreground">
                          {t("Help Center")}
                        </button>
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    {activeCategory && (
                      <>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                          <span className="text-muted-foreground">{t(activeCategory.titleKey)}</span>
                        </BreadcrumbItem>
                      </>
                    )}
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>{t(topic.titleKey)}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>

                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 max-w-[68ch] space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary" className="text-[11px]">
                        {t(KIND_LABEL_KEY[topic.kind])}
                      </Badge>
                      {state.kind === "ready" && !state.translated && (
                        <Badge variant="outline" className="text-[11px] text-muted-foreground">
                          {t("This page is not translated yet — showing the English version")}
                        </Badge>
                      )}
                    </div>
                    <h1
                      ref={articleHeadingRef}
                      tabIndex={-1}
                      className="font-semibold text-2xl tracking-tight focus:outline-none"
                    >
                      {t(topic.titleKey)}
                    </h1>
                    <p className="text-muted-foreground text-sm leading-relaxed">{t(topic.summaryKey)}</p>
                  </div>

                  {topic.actionHref && topic.actionLabelKey && (
                    <Button asChild size="sm" className="tactile-press shrink-0 gap-1.5">
                      <Link href={topic.actionHref}>
                        <span>{t(topic.actionLabelKey)}</span>
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </Button>
                  )}
                </div>
              </header>

              {/* Inline collapsible TOC for viewports where the right TOC column is hidden */}
              {state.kind === "ready" && headings.length > 1 && (
                <Collapsible
                  open={mobileTocOpen}
                  onOpenChange={setMobileTocOpen}
                  className="@[1060px]:hidden rounded-lg border border-border/60 bg-muted/20 px-3.5 py-2.5"
                >
                  <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 font-medium text-muted-foreground text-xs uppercase tracking-wide hover:text-foreground">
                    <span className="flex items-center gap-1.5">
                      <List className="size-3.5" aria-hidden="true" />
                      {t("On this page")}
                    </span>
                    <ChevronDown
                      className={cn("size-3.5 transition-transform", mobileTocOpen && "rotate-180")}
                      aria-hidden="true"
                    />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="artex-accordion pt-2">
                    <ul className="space-y-1 text-sm">
                      {headings.map((h) => (
                        <li key={h.id} className={h.level === 3 ? "pl-3" : undefined}>
                          <a
                            href={`#${h.id}`}
                            onClick={(e) => {
                              e.preventDefault();
                              jumpToHeading(h.id);
                            }}
                            className="block py-1 text-muted-foreground hover:text-foreground"
                          >
                            {h.text}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </CollapsibleContent>
                </Collapsible>
              )}

              {/* Article body */}
              <div aria-live="polite">
                {state.kind === "loading" && (
                  <div className="max-w-[68ch] space-y-3 py-2" aria-busy="true">
                    {[92, 78, 86, 64, 80].map((width) => (
                      <div key={width} className="artex-skeleton h-4 rounded" style={{ width: `${width}%` }} />
                    ))}
                    <span className="sr-only">{t("Loading documentation")}</span>
                  </div>
                )}

                {state.kind === "error" && (
                  <div className="flex flex-col items-start gap-3 rounded-lg border border-border/70 bg-muted/25 p-5">
                    <p className="text-muted-foreground text-sm">{t("Failed to load this documentation page")}</p>
                    <Button variant="outline" size="sm" onClick={() => setAttempt((n) => n + 1)}>
                      <RefreshCw aria-hidden="true" className="size-3.5" /> {t("Try again")}
                    </Button>
                  </div>
                )}

                {state.kind === "ready" && (
                  <div lang={state.translated ? locale : "en"}>
                    <HelpMarkdown text={state.content} activeLocale={locale} onSelectTopic={navigateTopic} />
                  </div>
                )}
              </div>

              {/* Related topics */}
              {relatedTopics.length > 0 && (
                <section className="max-w-3xl space-y-2.5 pt-2">
                  <Separator />
                  <div className="flex items-center gap-1.5 pt-2 font-medium text-muted-foreground text-xs uppercase tracking-wide">
                    <BookOpen className="size-3.5" aria-hidden="true" />
                    <span>{t("Related topics")}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {relatedTopics.map((rel) => (
                      <Button
                        key={rel.id}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => navigateTopic(rel.id)}
                        className="tactile-press gap-1.5"
                      >
                        <span>{t(rel.titleKey)}</span>
                        <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
                      </Button>
                    ))}
                  </div>
                </section>
              )}

              {/* Previous / Next navigation */}
              {(prevTopic ?? nextTopic) && (
                <nav
                  aria-label={t("Topic pagination")}
                  className="grid max-w-3xl gap-3 border-border/60 border-t pt-5 sm:grid-cols-2"
                >
                  {prevTopic ? (
                    <button
                      type="button"
                      onClick={() => navigateTopic(prevTopic.id)}
                      className="tactile-press group flex flex-col items-start gap-1 rounded-lg border border-border/70 bg-card p-3.5 text-left transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="inline-flex items-center gap-1 text-muted-foreground text-xs">
                        <ArrowLeft className="size-3.5" aria-hidden="true" />
                        {t("Previous")}
                      </span>
                      <span className="font-medium text-sm group-hover:text-primary">{t(prevTopic.titleKey)}</span>
                    </button>
                  ) : (
                    <div className="hidden sm:block" />
                  )}

                  {nextTopic && (
                    <button
                      type="button"
                      onClick={() => navigateTopic(nextTopic.id)}
                      className="tactile-press group flex flex-col items-end gap-1 rounded-lg border border-border/70 bg-card p-3.5 text-right transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="inline-flex items-center gap-1 text-muted-foreground text-xs">
                        {t("Next")}
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </span>
                      <span className="font-medium text-sm group-hover:text-primary">{t(nextTopic.titleKey)}</span>
                    </button>
                  )}
                </nav>
              )}
            </article>
          )}
        </main>

        {/* Right sticky TOC column (only when container has >= 1060px so reading column stays >= 620px) */}
        {topic && state.kind === "ready" && headings.length > 0 && (
          <aside className="sticky top-6 @[1060px]:block hidden w-52 shrink-0 self-start">
            <div className="max-h-[calc(100vh-4rem)] overflow-y-auto pl-2">
              <HelpToc headings={headings} activeHeadingId={activeHeadingId} onJump={jumpToHeading} />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
