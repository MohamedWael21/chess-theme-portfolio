"use client";

import { useEffect, useRef } from "react";

function getScrollStops(): number[] {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section[id]"));
  const rawStops: number[] = [];

  for (const section of sections) {
    if (section.id === "projects") {
      const runway = section.querySelector<HTMLElement>(".projects__runway--pinned");
      if (runway) {
        const runwayTop = Math.round(runway.getBoundingClientRect().top + window.scrollY);
        const scrollable = Math.max(0, runway.offsetHeight - window.innerHeight);
        if (scrollable > 60) {
          rawStops.push(runwayTop);
          rawStops.push(Math.round(runwayTop + scrollable * 0.5));
          rawStops.push(Math.round(runwayTop + scrollable));
          continue;
        }
      }
    }

    const sectionTop = Math.round(section.getBoundingClientRect().top + window.scrollY);
    rawStops.push(Math.min(sectionTop, maxScroll));
  }

  // Ensure unique, sorted stops
  const sorted = Array.from(new Set(rawStops.map((v) => Math.max(0, Math.min(v, maxScroll))))).sort(
    (a, b) => a - b,
  );

  // Deduplicate stops that sit within 24px of one another
  const deduped: number[] = [];
  for (const stop of sorted) {
    if (deduped.length === 0 || stop - deduped[deduped.length - 1] > 24) {
      deduped.push(stop);
    }
  }

  return deduped;
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest("input, textarea, select, [contenteditable='true'], [role='textbox']"),
  );
}

export default function KeyboardScrollSnap() {
  const pendingTargetRef = useRef<{ index: number; expiresAt: number } | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (
        event.key !== "ArrowDown" &&
        event.key !== "ArrowUp" &&
        event.key !== "PageDown" &&
        event.key !== "PageUp"
      ) {
        return;
      }

      if (isInteractiveTarget(event.target) || isInteractiveTarget(document.activeElement)) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;

      const stops = getScrollStops();
      if (stops.length < 2) return;

      const direction = event.key === "ArrowDown" || event.key === "PageDown" ? 1 : -1;
      const now = performance.now();
      const scrollY = window.scrollY;

      let targetIndex = -1;

      if (pendingTargetRef.current && now < pendingTargetRef.current.expiresAt) {
        targetIndex = pendingTargetRef.current.index + direction;
      } else if (direction === 1) {
        targetIndex = stops.findIndex((stop) => stop > scrollY + 32);
      } else {
        for (let i = stops.length - 1; i >= 0; i -= 1) {
          if (stops[i] < scrollY - 32) {
            targetIndex = i;
            break;
          }
        }
      }

      if (targetIndex < 0 || targetIndex >= stops.length) {
        return;
      }

      event.preventDefault();
      pendingTargetRef.current = { index: targetIndex, expiresAt: now + 450 };

      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({
        top: stops[targetIndex],
        behavior: prefersReduced ? "auto" : "smooth",
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return null;
}
