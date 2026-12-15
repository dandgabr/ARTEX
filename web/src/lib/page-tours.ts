"use client";

// Per-page guided tours (driver.js), keyed by route.
//
// Steps reuse HELP_REGISTRY entries (helpEntry: "screen.field") so field
// explanations are authored once and stay localized through the existing
// dictionaries. Inline title/body are only for steps that are not a field.
//
// Fail-open everywhere: an anchor missing from the DOM or a registry entry
// that no longer exists silently skips the step. The drift test
// (page-tours.test.mjs) keeps PAGE_TOURS × HELP_REGISTRY honest.

import { driver } from "driver.js";
import "driver.js/dist/driver.css";

import { helpEntry } from "@/components/help-popover";
import { t } from "@/i18n";

export interface PageTourStep {
  /** data-tour anchor attribute value. Missing anchors skip the step. */
  anchor: string;
  /** HELP_REGISTRY field id ("screen.field"); resolves title/body + doc topic. */
  helpEntry?: string;
  /** Inline overrides for steps that are not a field. */
  title?: string;
  body?: string;
  side?: "top" | "bottom" | "left" | "right";
}

export const PAGE_TOURS: Record<string, PageTourStep[]> = {
  "tasks.new": [
    { anchor: "tour-task-name", helpEntry: "task.scope", title: undefined },
    { anchor: "tour-task-goal", helpEntry: "task.goals" },
  ],
  "system.llm": [{ anchor: "tour-llm-profile", helpEntry: "llm.profile" }],
  "system.settings": [{ anchor: "tour-llm-concurrency", helpEntry: "settings.worker-concurrency" }],
  "tasks.detail": [
    { anchor: "tour-tasksd-overview", helpEntry: "tasks.detail.overview" },
    { anchor: "tour-tasksd-lineage", helpEntry: "tasks.detail.graph" },
    { anchor: "tour-tasksd-actions", helpEntry: "tasks.detail.lifecycle" },
  ],
  findings: [
    { anchor: "tour-findings-views", helpEntry: "findings.views" },
    { anchor: "tour-findings-severity", helpEntry: "concepts.severity" },
    { anchor: "tour-findings-triage", helpEntry: "concepts.disposition" },
  ],
  "findings.detail": [
    { anchor: "tour-fd-digest", helpEntry: "findings.detail.digest" },
    { anchor: "tour-fd-retest", helpEntry: "findings.detail.retest" },
    { anchor: "tour-fd-traffic", helpEntry: "findings.detail.traffic" },
  ],
  assets: [
    { anchor: "tour-assets-dsl", helpEntry: "assets.dsl" },
    { anchor: "tour-assets-kinds", helpEntry: "assets.kinds" },
  ],
  sync: [
    { anchor: "tour-sync-source", helpEntry: "sync.source" },
    { anchor: "tour-sync-scope", helpEntry: "sync.scope" },
    { anchor: "tour-sync-run", helpEntry: "sync.run" },
  ],
  agents: [
    { anchor: "tour-agents-list", helpEntry: "agents.lifecycle" },
    { anchor: "tour-agents-skills", helpEntry: "agents.skills" },
  ],
  skills: [
    { anchor: "tour-skills-install", helpEntry: "skills.install" },
    { anchor: "tour-skills-gaps", helpEntry: "agents.skills" },
  ],
  "system.tools": [{ anchor: "tour-tools-scope", helpEntry: "tools.grants" }],
  mcp: [{ anchor: "tour-mcp-servers", helpEntry: "mcp.servers" }],
  "intercept.rules": [{ anchor: "tour-intercept-match", helpEntry: "intercept.rules.match" }],
  "intercept.approvals": [{ anchor: "tour-approvals-queue", helpEntry: "approvals.queue" }],
  notify: [{ anchor: "tour-notify-routing", helpEntry: "notify.routing" }],
  workspace: [{ anchor: "tour-workspace-artifacts", helpEntry: "workspace.artifacts" }],
  traffic: [{ anchor: "tour-traffic-capture", helpEntry: "traffic.capture" }],
  "llm-records": [{ anchor: "tour-llmrec-view", helpEntry: "llm_records.view" }],
  logs: [{ anchor: "tour-logs-levels", helpEntry: "logs.levels" }],
  commands: [{ anchor: "tour-cmd-console", helpEntry: "commands.console" }],
  browser: [{ anchor: "tour-browser-session", helpEntry: "browser.session" }],
  chat: [{ anchor: "tour-chat-mode", helpEntry: "chat.mode" }],
  "intercept.assets": [{ anchor: "tour-intassets-scope", helpEntry: "intercept_assets.scope" }],
  "chat-bridge": [{ anchor: "tour-bridge-token", helpEntry: "chat_bridge.token" }],
};

// tourForRoute resolves a route (dotted key, or pathname like /system/settings)
// to its steps. Candidates: direct key, dotted path, last-two segments, last
// segment — so nested pages inherit their parent tour.
export function tourForRoute(route: string): PageTourStep[] {
  const segs = route.replace(/\/$/, "").replace(/^\//, "").split("/").filter(Boolean);
  const cands: string[] = [route, segs.join(".")];
  if (segs.length >= 2) cands.push(segs.slice(-2).join("."));
  if (segs.length >= 1) cands.push(segs[segs.length - 1]);
  for (const key of cands) {
    const direct = PAGE_TOURS[key];
    if (direct) return direct;
  }
  return [];
}

/** Runs the page tour over the steps whose anchors exist right now. */
export function startPageTour(route: string, onDone?: () => void): void {
  const steps = tourForRoute(route)
    .map((step) => {
      const entry = step.helpEntry ? helpEntry(step.helpEntry) : null;
      const title = step.title ?? entry?.title ?? "";
      const body = step.body ?? entry?.body ?? "";
      if (!title || !body) return null; // registry entry removed → skip silently
      const element = document.querySelector(`[data-tour="${step.anchor}"]`);
      if (!element) return null;
      return {
        element: `[data-tour="${step.anchor}"]`,
        popover: { title: t(title), description: t(body), side: step.side ?? "bottom" },
      };
    })
    .filter((s): s is NonNullable<typeof s> => s !== null);
  if (!steps.length) {
    // Empty page (no anchors mounted): fall back to the Help Center topic of
    // the first step instead of a dead overlay.
    const first = tourForRoute(route)[0];
    const entry = first?.helpEntry ? helpEntry(first.helpEntry) : null;
    if (entry?.topic) {
      window.location.href = `/help?topic=${entry.topic}`;
      return;
    }
    onDone?.();
    return;
  }
  const driverObj = driver({
    steps,
    showProgress: true,
    animate: !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    nextBtnText: t("Next"),
    prevBtnText: t("Back"),
    doneBtnText: t("Finish"),
    popoverClass: "artex-page-tour",
    onCloseClick: () => driverObj.destroy(),
    onDestroyStarted: () => {
      driverObj.destroy();
      onDone?.();
    },
  });
  driverObj.drive();
}
