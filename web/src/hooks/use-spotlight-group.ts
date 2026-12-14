"use client";

import { useEffect, useRef } from "react";

/**
 * Tracks pointer coordinates across a group of `[data-spotlight]` elements
 * with a single passive listener throttled via requestAnimationFrame.
 * Writes `--spot-x` / `--spot-y` directly to element styles (zero React re-renders)
 * and exits immediately on coarse pointers or prefers-reduced-motion.
 */
export function useSpotlightGroup<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container || typeof window === "undefined") return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(pointer: coarse)").matches
    ) {
      return;
    }

    let rafId = 0;
    let lastX = 0;
    let lastY = 0;

    const update = () => {
      rafId = 0;
      const targets = container.querySelectorAll<HTMLElement>("[data-spotlight]");
      const rects = Array.from(targets, (el) => ({ el, rect: el.getBoundingClientRect() }));
      for (const { el, rect } of rects) {
        el.style.setProperty("--spot-x", `${lastX - rect.left}px`);
        el.style.setProperty("--spot-y", `${lastY - rect.top}px`);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const onPointerLeave = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return ref;
}
