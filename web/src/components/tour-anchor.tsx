"use client";

import type * as React from "react";

import { cn } from "@/lib/utils";

// TourAnchor wraps a stable container with the data-tour attribute tours key
// on. Anchor the container (card/label group/th/filter group), never a
// conditional element, never a bare icon.
//
// Naming contract (dev-validated): tour-<context>-<element>, kebab-case,
// unique per page. The drift test (page-tours.test.mjs) checks that every id
// used by PAGE_TOURS/TOUR_STEPS exists in the source, and this helper enforces
// the naming pattern at runtime in development.

export function TourAnchor({
  id,
  as: Tag = "div",
  className,
  children,
  ...rest
}: {
  id: string;
  as?: React.ElementType;
  className?: string;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLElement>) {
  if (process.env.NODE_ENV !== "production" && !/^tour-[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
    // eslint-disable-next-line no-console -- dev-only authoring guard
    console.warn(`[tour-anchor] invalid id "${id}": expected tour-<context>-<element> (kebab-case)`);
  }
  return (
    <Tag data-tour={id} className={cn("relative", className)} {...rest}>
      {children}
    </Tag>
  );
}
