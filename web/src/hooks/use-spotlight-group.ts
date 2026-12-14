"use client";

import { useEffect, useRef } from "react";

import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * Tracks pointer coordinates on the currently hovered `[data-spotlight]` element
 * inside the container using a single passive listener throttled via rAF.
 * Writes `--spot-x` / `--spot-y` directly to element style (zero React re-renders)
 * and disables automatically on coarse pointers or prefers-reduced-motion.
 */
export function useSpotlightGroup<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const container = ref.current;
    if (!container || typeof window === "undefined" || reducedMotion) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let rafId = 0;
    let activeTarget: HTMLElement | null = null;
    let lastX = 0;
    let lastY = 0;

    const update = () => {
      rafId = 0;
      if (!activeTarget) return;
      const rect = activeTarget.getBoundingClientRect();
      activeTarget.style.setProperty("--spot-x", `${lastX - rect.left}px`);
      activeTarget.style.setProperty("--spot-y", `${lastY - rect.top}px`);
    };

    const onPointerMove = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-spotlight]") ?? null;
      if (!target || !container.contains(target)) {
        activeTarget = null;
        return;
      }
      activeTarget = target;
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const onPointerLeave = () => {
      activeTarget = null;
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
  }, [reducedMotion]);

  return ref;
}
