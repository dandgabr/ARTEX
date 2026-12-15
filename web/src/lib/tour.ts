"use client";

// Guided tour (driver.js) for first-time operators.
//
// User contract (explicit requirement): the tour is offered on first login via
// a dialog — it never auto-runs — and it can be started and stopped at any
// time from the Help Center or System Settings. Disabling mid-tour ends it
// immediately and persists the choice; a disabled tour never auto-plays again.
//
// Every step text is a plain English i18n key, so the tour inherits the UI
// locales through the existing dictionaries.

import { type Driver, driver } from "driver.js";
import "driver.js/dist/driver.css";

import { t } from "@/i18n";

const OFFERED_KEY = "artex.tour_offered";

export interface TourStep {
  /** data-tour anchor attribute value. Missing anchors are skipped silently. */
  anchor: string;
  title: string;
  body: string;
  side?: "top" | "bottom" | "left" | "right";
}

export const TOUR_STEPS: TourStep[] = [
  {
    anchor: "tour-nav-tasks",
    title: "Tasks",
    body: "Create a scoped engagement here: define what the agents may test and the goals to prove.",
    side: "right",
  },
  {
    anchor: "tour-nav-findings",
    title: "Findings",
    body: "Confirmed, evidence-backed results land here — severity, narrative and the traffic that proves them.",
    side: "right",
  },
  {
    anchor: "tour-nav-llm",
    title: "LLM configuration",
    body: "Model profiles for the planner and workers. A healthy profile is required before tasks run.",
    side: "right",
  },
  {
    anchor: "tour-nav-help-center",
    title: "Help Center",
    body: "Localized documentation for every screen — and this tour again whenever you want.",
    side: "right",
  },
];

export function tourOffered(): boolean {
  try {
    return localStorage.getItem(OFFERED_KEY) === "1";
  } catch {
    return true; // storage blocked: never nag
  }
}

export function markTourOffered() {
  try {
    localStorage.setItem(OFFERED_KEY, "1");
  } catch {
    /* storage blocked */
  }
}

function anchorExists(anchor: string): boolean {
  return document.querySelector(`[data-tour="${anchor}"]`) !== null;
}

/** Runs the tour over the steps whose anchors exist right now. */
export function startTour(onDone?: () => void, onStopped?: () => void): void {
  const steps = TOUR_STEPS.filter((s) => anchorExists(s.anchor)).map((s) => ({
    element: `[data-tour="${s.anchor}"]`,
    popover: { title: t(s.title), description: t(s.body), side: s.side ?? "right" },
  }));
  if (!steps.length) {
    onDone?.();
    return;
  }
  const driverObj: Driver = driver({
    steps,
    showProgress: true,
    nextBtnText: t("Next"),
    prevBtnText: t("Back"),
    doneBtnText: t("Finish"),
    progressText: t("{{current}} of {{total}}", { current: "{{current}}", total: "{{total}}" }),
    onCloseClick: () => {
      // Closing the popover (Esc / X) is a stop: persist and don't offer again
      // until the user asks for the tour explicitly.
      markTourOffered();
      onStopped?.();
      driverObj.destroy();
    },
    onDestroyStarted: () => {
      markTourOffered();
      onDone?.();
      driverObj.destroy();
    },
  });
  driverObj.drive();
}

/** Stops a running tour programmatically (the disable-anytime path). */
export function stopTour(): void {
  // driver.js exposes destroy only through the instance; a fresh instance
  // without steps self-destroys the active overlay.
  try {
    const d = driver({ steps: [] });
    d.destroy();
  } catch {
    /* no active tour */
  }
}
