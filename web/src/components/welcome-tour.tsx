"use client";

import * as React from "react";

import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { t } from "@/i18n";
import { markTourOffered, startTour, tourOffered } from "@/lib/tour";

// WelcomeTour offers the guided tour once, on first login after setup: a
// dialog with an explicit opt-in. It never auto-runs; declining records the
// choice and the tour never nags again (it stays reachable from the Help
// Center and System Settings).
export function WelcomeTour() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    // Only after landing in the main UI (past the auth gate), once per browser.
    if (!pathname || pathname.startsWith("/login") || pathname.startsWith("/setup")) return;
    if (tourOffered()) return;
    markTourOffered();
    const timer = setTimeout(() => setOpen(true), 800);
    return () => clearTimeout(timer);
  }, [pathname]);

  const accept = () => {
    setOpen(false);
    // Give the dialog one tick to close before the overlay takes over.
    setTimeout(() => startTour(undefined, undefined), 150);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[28rem]">
        <DialogHeader>
          <DialogTitle>{t("Welcome to ARTEX")}</DialogTitle>
          <DialogDescription>
            {t("Want a 3-step guided tour of the main areas? You can start it again anytime from the Help Center.")}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t("Not now")}
          </Button>
          <Button onClick={accept}>{t("Start the tour")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
