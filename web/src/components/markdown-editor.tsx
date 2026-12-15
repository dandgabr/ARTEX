"use client";

import * as React from "react";

import {
  BoldIcon,
  CodeIcon,
  EyeIcon,
  HeadingIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  PencilIcon,
  QuoteIcon,
} from "lucide-react";

import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { t } from "@/i18n";
import { cn } from "@/lib/utils";

// MarkdownEditor is the long-form text editor for skills, agent prompts and
// similar content: an Edit/Preview pair over the existing renderer.
//
//   - Edit: raw text, monospace — the same Textarea contract as before, so the
//     caller keeps its value/onChange flow (uncontrolled wrapper).
//   - Preview: rendered with components/markdown.tsx (same-origin image guard).
//   - Split (≥xl): side-by-side, when there is room.
//   - Toolbar wraps the current selection (bold/italic/heading/list/quote/link)
//     in Edit and Split modes.
//
// It is deliberately NOT the Help Center renderer: no callouts/TOC — skills and
// prompts are plain GFM.

type EditorMode = "edit" | "preview" | "split";

interface MarkdownEditorProps {
  value: string;
  onChange: (next: string) => void;
  /** Placeholder for the textarea. */
  placeholder?: string;
  /** Min height class for the editing surface. */
  className?: string;
  /** Extra content rendered under the editor (e.g. translation panel). */
  footer?: React.ReactNode;
  /** Announce that the buffer has unsaved changes (Preview hint). */
  dirty?: boolean;
}

const DEFAULT_MIN = "min-h-[300px]";

export function MarkdownEditor({ value, onChange, placeholder, className, footer, dirty }: MarkdownEditorProps) {
  const [mode, setMode] = React.useState<EditorMode>("edit");
  const areaRef = React.useRef<HTMLTextAreaElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Wrap the current selection with markers (toolbar + Ctrl+B/I/K).
  const wrapSelection = (before: string, after: string, placeholderText: string) => {
    const area = areaRef.current;
    if (!area) return;
    const start = area.selectionStart;
    const end = area.selectionEnd;
    const selected = value.slice(start, end) || placeholderText;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    // Restore selection around the wrapped text on the next render.
    requestAnimationFrame(() => {
      area.focus();
      area.selectionStart = start + before.length;
      area.selectionEnd = start + before.length + selected.length;
    });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const key = e.key.toLowerCase();
    if (key === "b") {
      e.preventDefault();
      wrapSelection("**", "**", t("bold text"));
    } else if (key === "i") {
      e.preventDefault();
      wrapSelection("*", "*", t("italic text"));
    } else if (key === "k") {
      e.preventDefault();
      wrapSelection("[", "](https://example.com)", t("link text"));
    } else if (key === "p" && e.shiftKey) {
      e.preventDefault();
      setMode((m) => (m === "edit" ? "split" : m === "split" ? "preview" : "edit"));
    }
  };

  const showTextarea = mode !== "preview";
  const showPreview = mode !== "edit";
  const split = mode === "split";

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-center gap-1">
        <div className="flex items-center rounded-md border p-0.5">
          <Button
            type="button"
            size="sm"
            variant={mode === "edit" ? "secondary" : "ghost"}
            className="h-7 gap-1 px-2 text-xs"
            onClick={() => setMode("edit")}
            aria-pressed={mode === "edit"}
          >
            <PencilIcon aria-hidden="true" className="size-3.5" /> {t("Edit")}
          </Button>
          {mode === "edit" || mode === "split" ? (
            <Button
              type="button"
              size="sm"
              variant={mode === "split" ? "secondary" : "ghost"}
              className="h-7 gap-1 px-2 text-xs"
              onClick={() => setMode("split")}
              aria-pressed={mode === "split"}
            >
              <span className="hidden sm:inline">{t("Split")}</span>
              <span className="sm:hidden">{t("Preview")}</span>
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant={mode === "preview" ? "secondary" : "ghost"}
            className="h-7 gap-1 px-2 text-xs"
            onClick={() => setMode("preview")}
            aria-pressed={mode === "preview"}
          >
            <EyeIcon aria-hidden="true" className="size-3.5" /> {t("Preview")}
          </Button>
        </div>

        {/* Toolbar: wraps the selection; meaningful in Edit and Split modes. */}
        {showTextarea && (
          <div className="flex items-center gap-0.5">
            <Separator orientation="vertical" className="mx-1 h-5" />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-7"
              title="Ctrl+B"
              aria-label={t("Bold")}
              onClick={() => wrapSelection("**", "**", t("bold text"))}
            >
              <BoldIcon aria-hidden="true" className="size-3.5" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-7"
              title="Ctrl+I"
              aria-label={t("Italic")}
              onClick={() => wrapSelection("*", "*", t("italic text"))}
            >
              <ItalicIcon aria-hidden="true" className="size-3.5" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-7"
              title={t("Heading")}
              aria-label={t("Heading")}
              onClick={() => wrapSelection("## ", "", t("heading"))}
            >
              <HeadingIcon aria-hidden="true" className="size-3.5" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-7"
              title={t("List")}
              aria-label={t("List")}
              onClick={() => wrapSelection("- ", "", t("item"))}
            >
              <ListIcon aria-hidden="true" className="size-3.5" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-7"
              title={t("Numbered list")}
              aria-label={t("Numbered list")}
              onClick={() => wrapSelection("1. ", "", t("item"))}
            >
              <ListOrderedIcon aria-hidden="true" className="size-3.5" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-7"
              title={t("Quote")}
              aria-label={t("Quote")}
              onClick={() => wrapSelection("> ", "", t("quoted text"))}
            >
              <QuoteIcon aria-hidden="true" className="size-3.5" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-7"
              title={t("Code")}
              aria-label={t("Code")}
              onClick={() => wrapSelection("`", "`", t("code"))}
            >
              <CodeIcon aria-hidden="true" className="size-3.5" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-7"
              title="Ctrl+K"
              aria-label={t("Insert link")}
              onClick={() => wrapSelection("[", "](https://example.com)", t("link text"))}
            >
              <LinkIcon aria-hidden="true" className="size-3.5" />
            </Button>
          </div>
        )}

        {mode === "preview" && dirty && (
          <span className="text-muted-foreground ml-auto text-xs">
            {t("Unsaved changes — preview reflects the current buffer")}
          </span>
        )}
        {showTextarea && (
          <span className="text-muted-foreground ml-auto hidden text-[10px] lg:inline">
            Ctrl+B · Ctrl+I · Ctrl+K · Ctrl+Shift+P
          </span>
        )}
      </div>

      <div className={cn("grid gap-2", split ? "lg:grid-cols-2" : "grid-cols-1")}>
        {showTextarea && (
          <textarea
            ref={areaRef}
            spellCheck={false}
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            className={cn(
              "w-full resize-none rounded-md border bg-background p-3 font-mono text-xs leading-relaxed",
              "focus-visible:outline-ring/60 focus-visible:outline-2",
              DEFAULT_MIN,
            )}
          />
        )}
        {showPreview && (
          <div className={cn("overflow-auto rounded-md border bg-muted/20 p-3 text-sm leading-relaxed", DEFAULT_MIN)}>
            {value.trim() ? (
              <Markdown text={value} />
            ) : (
              <p className="text-muted-foreground text-xs">{t("Nothing to preview yet")}</p>
            )}
          </div>
        )}
      </div>
      {footer}
      {/* Hidden per-mode anchor for tests */}
      <span className="sr-only" data-editor-mode={mode} />
      <input ref={fileInputRef} type="file" className="hidden" aria-hidden="true" tabIndex={-1} />
    </div>
  );
}
