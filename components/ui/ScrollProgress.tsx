"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import ChessPiece, { type PieceName } from "@/components/pieces/ChessPiece";
import { content } from "@/data/content";

const boardSquares = Array.from({ length: 24 }, (_, index) => index);

type SectionStop = {
  id: string;
  label: string;
  piece: PieceName;
};

const sectionStops: SectionStop[] = [
  { id: "home", label: "Home", piece: "pawn" },
  { id: "about", label: "About", piece: "pawn" },
  { id: "projects", label: content.sections.projects, piece: "rook" },
  { id: "more", label: content.sections.more, piece: "knight" },
  { id: "skills", label: content.sections.skills, piece: "bishop" },
  { id: "education", label: content.sections.education, piece: "king" },
  { id: "contact", label: content.sections.contact, piece: "queen" },
];

export default function ScrollProgress() {
  const progressBarRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lastPercentRef = useRef(-1);
  const [trackWidth, setTrackWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightSurface, setIsLightSurface] = useState(false);
  const [stopPositions, setStopPositions] = useState<number[]>(
    sectionStops.map((_, index) => index / (sectionStops.length - 1)),
  );
  const reducedMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll();

  const medallionSize = 28;
  const fillScaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const medallionX = useTransform(
    scrollYProgress,
    [0, 1],
    [0, Math.max(0, trackWidth - medallionSize)],
  );

  // Measure track width and real section scroll percentages
  useEffect(() => {
    let rafId = 0;

    const computePositions = () => {
      const nextWidth = trackRef.current?.clientWidth ?? 0;
      setTrackWidth((current) => (current === nextWidth ? current : nextWidth));

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const nextPositions = sectionStops.map((stop) => {
        const el = document.getElementById(stop.id);
        if (!el) return 0;
        const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY);
        return Math.max(0, Math.min(1, top / maxScroll));
      });
      setStopPositions((current) => {
        if (
          current.length === nextPositions.length &&
          current.every((val, i) => Math.abs(val - nextPositions[i]) < 0.001)
        ) {
          return current;
        }
        return nextPositions;
      });
    };

    const scheduleCompute = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        computePositions();
      });
    };

    computePositions();
    const resizeObserver = new ResizeObserver(scheduleCompute);
    resizeObserver.observe(document.body);
    window.addEventListener("resize", scheduleCompute, { passive: true });
    window.addEventListener("load", scheduleCompute);

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", scheduleCompute);
      window.removeEventListener("load", scheduleCompute);
    };
  }, []);

  // Track active section and light/dark surface at the bottom edge
  useEffect(() => {
    let rafId = 0;
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section[id]"));
    if (sections.length === 0) return;

    const syncSurface = () => {
      const probeY = window.innerHeight - 18;
      let bottomSection = sections[0];
      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          bottomSection = section;
        }
      }

      const nextLight = bottomSection.dataset.surface === "light";
      setIsLightSurface((current) => (current === nextLight ? current : nextLight));
    };

    const schedule = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        syncSurface();
      });
    };

    syncSurface();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    let nextActive = 0;
    for (let i = 0; i < stopPositions.length; i += 1) {
      if (progress + 0.015 >= stopPositions[i]) {
        nextActive = i;
      }
    }
    setActiveIndex((current) => (current === nextActive ? current : nextActive));

    const percent = Math.round(progress * 100);
    if (percent !== lastPercentRef.current) {
      lastPercentRef.current = percent;
      const bar = progressBarRef.current;
      if (bar) {
        bar.setAttribute("aria-valuenow", String(percent));
        bar.setAttribute("aria-valuetext", `${percent}%`);
      }
    }
  });

  const handleJump = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const activePiece = sectionStops[activeIndex]?.piece ?? "pawn";

  return (
    <div
      ref={progressBarRef}
      aria-label={content.progress.label}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={0}
      className={`scroll-progress${isLightSurface ? " scroll-progress--light" : ""}`}
      role="progressbar"
    >
      {/* Full-width bottom glass rail with board pattern + green fill */}
      <div ref={trackRef} className="scroll-progress__rail">
        <div aria-hidden="true" className="scroll-progress__squares">
          {boardSquares.map((square) => (
            <span key={square} className="scroll-progress__square" />
          ))}
        </div>

        <motion.div
          aria-hidden="true"
          className="scroll-progress__fill"
          style={{ scaleX: fillScaleX }}
        />

        {/* Clickable section notch markers */}
        <div className="scroll-progress__notches">
          {sectionStops.map((stop, index) => {
            const pct = (stopPositions[index] ?? 0) * 100;
            const isReached = index <= activeIndex;
            return (
              <button
                key={stop.id}
                aria-label={`Jump to ${stop.label}`}
                className={`scroll-progress__notch${isReached ? " scroll-progress__notch--reached" : ""}`}
                onClick={() => handleJump(stop.id)}
                style={{ left: `${pct}%` }}
                type="button"
              >
                <span aria-hidden="true" className="scroll-progress__notch-dot" />
                <span className="scroll-progress__tooltip">{stop.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Framed chess piece medallion riding the leading edge */}
      <motion.div
        aria-hidden="true"
        className="scroll-progress__medallion"
        style={{ x: medallionX }}
      >
        <AnimatePresence initial={false} mode="wait">
          <motion.span
            key={activePiece}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="scroll-progress__piece-inner"
            exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.72, y: reducedMotion ? 0 : -2 }}
            initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.72, y: reducedMotion ? 0 : 2 }}
            transition={{ duration: reducedMotion ? 0.08 : 0.18 }}
          >
            <ChessPiece className="scroll-progress__piece-svg" name={activePiece} />
          </motion.span>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
