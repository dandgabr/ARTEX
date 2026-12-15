"use client";

import React, {
  type ComponentPropsWithoutRef,
  createContext,
  isValidElement,
  useContext,
  useMemo,
  useState,
} from "react";

import Link from "next/link";

import { ArrowUpRight, Check, Copy, ExternalLink, ImageOff, ZoomIn } from "lucide-react";
import ReactMarkdown, { type Components, type ExtraProps } from "react-markdown";
import remarkGfm from "remark-gfm";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { locale, t } from "@/i18n";
import { type HelpLocale, slugifyHeading } from "@/lib/help-docs";
import { httpHref } from "@/lib/http-href";
import { cn } from "@/lib/utils";

import { HelpCallout, type HelpCalloutVariant } from "./help-callout";

const PreContext = createContext(false);

const SAFE_HELP_IMAGE = /^\/docs\/images\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9._-]+\.(?:webp|png|svg|jpg|jpeg)$/;
const CALLOUT_PREFIX = /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING)\]\s*/i;

function extractNodeText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractNodeText).join("");
  if (isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractNodeText(node.props.children);
  }
  return "";
}

function stripCalloutTag(children: React.ReactNode): { variant: HelpCalloutVariant; rest: React.ReactNode } | null {
  const arr = React.Children.toArray(children);
  const firstIdx = arr.findIndex((child) => !(typeof child === "string" && child.trim() === ""));
  if (firstIdx === -1) return null;
  const first = arr[firstIdx];
  if (!isValidElement<{ children?: React.ReactNode }>(first) || first.type !== "p") return null;

  const pChildren = React.Children.toArray(first.props.children);
  if (pChildren.length === 0 || typeof pChildren[0] !== "string") return null;
  const match = CALLOUT_PREFIX.exec(pChildren[0]);
  if (!match) return null;

  const variant = match[1].toUpperCase() as HelpCalloutVariant;
  const remainder = pChildren[0].slice(match[0].length);
  const nextPChildren = remainder ? [remainder, ...pChildren.slice(1)] : pChildren.slice(1);
  const rebuilt = [...arr];
  if (nextPChildren.length > 0) {
    rebuilt[firstIdx] = React.cloneElement(first, { key: first.key }, nextPChildren);
  } else {
    rebuilt.splice(firstIdx, 1);
  }
  return { variant, rest: rebuilt };
}

const LOCALE_TOKEN = /\{\{locale\}\}|%7B%7Blocale%7D%7D/gi;

function resolveHelpImagePaths(
  raw: string | undefined,
  activeLocale: HelpLocale,
): { primary?: string; fallback?: string } {
  if (!raw) return {};
  const primary = raw.replace(LOCALE_TOKEN, activeLocale);
  const fallback = raw.replace(LOCALE_TOKEN, "en");
  if (!SAFE_HELP_IMAGE.test(primary)) return {};
  return {
    primary,
    fallback: primary !== fallback && SAFE_HELP_IMAGE.test(fallback) ? fallback : undefined,
  };
}

function HelpCodeBlock({ children }: { children: React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  const codeText = useMemo(() => extractNodeText(children).replace(/\n$/, ""), [children]);

  const handleCopy = () => {
    if (!codeText) return;
    void navigator.clipboard?.writeText(codeText).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <PreContext.Provider value={true}>
      <div className="group relative my-4 max-w-3xl">
        <pre className="overflow-x-auto rounded-lg border border-border/70 bg-muted/60 px-4 py-3 pr-12 text-xs leading-relaxed">
          {children}
        </pre>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={handleCopy}
          aria-label={copied ? t("Copied") : t("Copy code")}
          title={copied ? t("Copied") : t("Copy code")}
          className="tactile-press absolute top-2 right-2 size-7 border border-border/60 bg-background/85 text-muted-foreground opacity-85 backdrop-blur-xs transition-opacity hover:text-foreground group-hover:opacity-100"
        >
          {copied ? (
            <Check className="size-3.5 text-[var(--chart-2)]" aria-hidden="true" />
          ) : (
            <Copy className="size-3.5" aria-hidden="true" />
          )}
        </Button>
        <span className="sr-only" aria-live="polite">
          {copied ? t("Copied to clipboard") : ""}
        </span>
      </div>
    </PreContext.Provider>
  );
}

function HelpCode({ className, children, ...rest }: ComponentPropsWithoutRef<"code"> & ExtraProps) {
  const inPre = useContext(PreContext);
  const block = inPre || /language-/.test(className ?? "");
  return block ? (
    <code className={className ? `block font-mono text-xs ${className}` : "block font-mono text-xs"} {...rest}>
      {children}
    </code>
  ) : (
    <code className="break-words rounded bg-muted px-1.5 py-0.5 font-mono text-[0.84em] text-foreground" {...rest}>
      {children}
    </code>
  );
}

function HelpImage({
  rawSrc,
  alt,
  activeLocale,
}: {
  rawSrc: string | undefined;
  alt: string | undefined;
  activeLocale: HelpLocale;
}) {
  const { primary, fallback } = resolveHelpImagePaths(rawSrc, activeLocale);
  const [src, setSrc] = useState<string | undefined>(primary);
  const [usedFallback, setUsedFallback] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);

  if (!src || failed) {
    return (
      <figure className="my-5 max-w-3xl rounded-xl border border-border/70 bg-muted/30 p-4 text-muted-foreground text-xs">
        <div className="flex items-center gap-2">
          <ImageOff className="size-4 shrink-0" aria-hidden="true" />
          <span>{alt && alt.trim().length > 0 ? alt : t("Screenshot unavailable")}</span>
        </div>
      </figure>
    );
  }

  const caption = alt && alt.trim().length > 0 ? alt : t("Interface preview");

  return (
    <figure className="my-6 max-w-3xl">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("Open screenshot in full view: {caption}", { caption })}
        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-border/80 bg-muted/30 p-1.5 text-left transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted/40">
          {!loaded && <div className="artex-skeleton absolute inset-0 rounded-lg" aria-hidden="true" />}
          {/* biome-ignore lint/performance/noImgElement: localized static help screenshots served from /docs/images/ */}
          <img
            src={src}
            alt={caption}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={() => {
              if (!usedFallback && fallback) {
                setUsedFallback(true);
                setSrc(fallback);
              } else {
                setFailed(true);
              }
            }}
            className={cn(
              "h-full w-full rounded-lg object-cover transition-opacity duration-200 dark:brightness-[0.9] dark:contrast-[1.04]",
              loaded ? "opacity-100" : "opacity-0",
            )}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-md border border-border/70 bg-background/90 px-2 py-1 font-medium text-foreground text-xs opacity-0 shadow-xs backdrop-blur-xs transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            <ZoomIn className="size-3.5" />
            {t("Zoom")}
          </span>
        </div>
      </button>
      <figcaption className="mt-2 flex flex-wrap items-center gap-2 text-muted-foreground text-xs">
        <span>{caption}</span>
        {usedFallback && activeLocale !== "en" && (
          <span className="rounded bg-muted px-1.5 py-0.5 text-[11px]">{t("Screenshot shown in English")}</span>
        )}
      </figcaption>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto p-2 sm:max-w-[min(92vw,1200px)] sm:p-4">
          <DialogHeader className="px-1">
            <DialogTitle className="text-sm">{caption}</DialogTitle>
            {usedFallback && activeLocale !== "en" && (
              <DialogDescription className="text-xs">{t("Screenshot shown in English")}</DialogDescription>
            )}
          </DialogHeader>
          <div className="overflow-hidden rounded-lg border border-border/70 bg-muted/20">
            {/* biome-ignore lint/performance/noImgElement: full-size lightbox preview of localized help screenshot */}
            <img
              src={src}
              alt={caption}
              className="max-h-[78vh] w-full object-contain dark:brightness-[0.92] dark:contrast-[1.03]"
            />
          </div>
        </DialogContent>
      </Dialog>
    </figure>
  );
}

export function HelpMarkdown({
  text,
  activeLocale = locale,
  onSelectTopic,
}: {
  text: string;
  activeLocale?: HelpLocale;
  onSelectTopic?: (topicId: string, hash?: string) => void;
}) {
  const components = useMemo<Components>(() => {
    const headingCounts = new Map<string, number>();
    const nextHeadingId = (children: React.ReactNode) => {
      const raw = slugifyHeading(extractNodeText(children));
      const seen = headingCounts.get(raw) ?? 0;
      headingCounts.set(raw, seen + 1);
      return seen === 0 ? raw : `${raw}-${seen + 1}`;
    };

    return {
      // H1 is already rendered in the article header; hide duplicate top H1 from the markdown file.
      h1: () => null,
      h2: ({ node, children, ...p }) => (
        <h2
          id={nextHeadingId(children)}
          className="mt-10 mb-3 max-w-[68ch] scroll-mt-6 border-border/60 border-b pb-2 font-semibold text-lg tracking-tight first:mt-0"
          {...p}
        >
          {children}
        </h2>
      ),
      h3: ({ node, children, ...p }) => (
        <h3
          id={nextHeadingId(children)}
          className="mt-6 mb-2 max-w-[68ch] scroll-mt-6 font-medium text-base text-foreground tracking-tight"
          {...p}
        >
          {children}
        </h3>
      ),
      h4: ({ node, children, ...p }) => (
        <h4 className="mt-4 mb-1.5 max-w-[68ch] font-medium text-foreground/90 text-sm" {...p}>
          {children}
        </h4>
      ),
      p: ({ node, ...p }) => <p className="my-3 max-w-[68ch] text-[15px] text-foreground/95 leading-7" {...p} />,
      ul: ({ node, ...p }) => (
        <ul className="my-3 max-w-[68ch] list-disc space-y-1.5 pl-5 text-[15px] text-foreground/95 leading-7" {...p} />
      ),
      ol: ({ node, ...p }) => (
        <ol
          className="my-3 max-w-[68ch] list-decimal space-y-1.5 pl-5 text-[15px] text-foreground/95 tabular-nums leading-7"
          {...p}
        />
      ),
      li: ({ node, ...p }) => <li className="pl-0.5" {...p} />,
      strong: ({ node, ...p }) => <strong className="font-semibold text-foreground" {...p} />,
      hr: () => <hr className="my-6 max-w-3xl border-border/60" />,
      blockquote: ({ node, children, ...p }) => {
        const callout = stripCalloutTag(children);
        if (callout) {
          return <HelpCallout variant={callout.variant}>{callout.rest}</HelpCallout>;
        }
        return (
          <blockquote
            className="my-4 max-w-[68ch] border-border border-l-2 pl-4 text-muted-foreground text-sm italic"
            {...p}
          >
            {children}
          </blockquote>
        );
      },
      pre: ({ children }) => <HelpCodeBlock>{children}</HelpCodeBlock>,
      code: HelpCode,
      table: ({ node, ...p }) => (
        <div className="my-5 max-w-3xl overflow-x-auto rounded-lg border border-border/70">
          <table className="w-full border-collapse text-sm" {...p} />
        </div>
      ),
      th: ({ node, ...p }) => (
        <th
          className="border-border/70 border-b bg-muted/50 px-3 py-2 text-left font-medium text-xs uppercase tracking-wide"
          {...p}
        />
      ),
      td: ({ node, ...p }) => <td className="border-border/50 border-t px-3 py-2 align-top text-sm leading-6" {...p} />,
      img: ({ src, alt }) => (
        <HelpImage rawSrc={typeof src === "string" ? src : undefined} alt={alt} activeLocale={activeLocale} />
      ),
      a: ({ node, href, title, children, ...p }) => {
        const target = href ?? "";
        const isCta = title?.trim().toLowerCase() === "cta";

        // Internal help topic link: /help?topic=<id>(#anchor)?
        if (target.startsWith("/help")) {
          try {
            const parsed = new URL(target, "http://artex.local");
            const topicId = parsed.searchParams.get("topic") ?? "";
            const hash = parsed.hash ? parsed.hash.slice(1) : undefined;
            if (topicId && onSelectTopic) {
              return (
                <a
                  href={target}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    onSelectTopic(topicId, hash);
                  }}
                  className="font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
                  {...p}
                >
                  {children}
                </a>
              );
            }
          } catch {
            /* fall through */
          }
        }

        // Same-page anchor link
        if (target.startsWith("#")) {
          return (
            <a
              href={target}
              className="font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
              {...p}
            >
              {children}
            </a>
          );
        }

        // Internal console route (/dashboard, /function/*, /system/*, /chat)
        if (target.startsWith("/") && !target.startsWith("//")) {
          if (isCta) {
            return (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="tactile-press my-1 inline-flex gap-1.5 no-underline"
              >
                <Link href={target}>
                  <span>{children}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </Button>
            );
          }
          return (
            <Link
              href={target}
              className="font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
            >
              {children}
            </Link>
          );
        }

        // External link
        const safeHref = httpHref(target);
        if (!safeHref) return <span>{children}</span>;
        return (
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
            {...p}
          >
            <span>{children}</span>
            <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
            <span className="sr-only"> ({t("opens in a new tab")})</span>
          </a>
        );
      },
    };
  }, [activeLocale, onSelectTopic]);

  return (
    <div className="min-w-0 [&>*:first-child]:mt-0">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {text}
      </ReactMarkdown>
    </div>
  );
}
