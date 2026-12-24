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
import ChessPiece from "@/components/pieces/ChessPiece";
import { content, education } from "@/data/content";

const ENTRY_THRESHOLDS = [0.06, 0.42, 0.78] as const;

export default function Education() {
  const c = content.education;
  const reducedMotion = useReducedMotion() ?? false;
  const timelineRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [trackTravel, setTrackTravel] = useState(0);
  const [promoted, setPromoted] = useState(reducedMotion);
  const [revealedCount, setRevealedCount] = useState(reducedMotion ? education.length : 0);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 78%", "end 52%"],
  });

  const pawnY = useTransform(scrollYProgress, [0, 1], [0, trackTravel]);
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateHeight = () => {
      setTrackTravel(Math.max(0, track.clientHeight - 40));
    };

    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setRevealedCount(education.length);
      setPromoted(true);
    }
  }, [reducedMotion]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (reducedMotion) return;

    let nextCount = 0;
    for (const threshold of ENTRY_THRESHOLDS) {
      if (latest >= threshold) nextCount += 1;
    }
    setRevealedCount((current) => Math.max(current, nextCount));

    const shouldPromote = latest >= 0.92;
    setPromoted((current) => (current === shouldPromote ? current : shouldPromote));
  });

  return (
    <section
      aria-label={c.sectionLabel}
      className="education"
      data-surface="light"
      id="education"
    >
      {/* crisp board border transitioning from Skills */}
      <div aria-hidden="true" className="education__top-rule" />

      <div className="education__inner">
        <header className="education__header">
          <motion.p
            className="education__eyebrow"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            transition={{ duration: 0.35 }}
            viewport={{ once: true, amount: 0.4 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            {c.eyebrow}
          </motion.p>
          <motion.h2
            className="education__heading"
            initial={reducedMotion ? false : { opacity: 0, y: 22 }}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true, amount: 0.4 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            {c.heading}
          </motion.h2>
        </header>

        <div className="scoresheet">
          {/* tournament score-sheet meta header */}
          <dl className="scoresheet__meta">
            <div className="scoresheet__meta-cell">
              <dt>Event</dt>
              <dd>{c.sheetMeta.event}</dd>
            </div>
            <div className="scoresheet__meta-cell">
              <dt>Site</dt>
              <dd>{c.sheetMeta.site}</dd>
            </div>
            <div className="scoresheet__meta-cell">
              <dt>Player</dt>
              <dd>{c.sheetMeta.player}</dd>
            </div>
            <div className="scoresheet__meta-cell">
              <dt>Notation</dt>
              <dd>{c.sheetMeta.result}</dd>
            </div>
          </dl>

          <div ref={timelineRef} className="scoresheet__timeline">
            {/* vertical rail & pawn -> queen piece */}
            <div ref={trackRef} aria-hidden="true" className="scoresheet__rail">
              <span className="scoresheet__rail-base" />
              <motion.span
                className="scoresheet__rail-fill"
                style={{ scaleY: reducedMotion ? 1 : lineScaleY }}
              />
              <motion.div
                className={`scoresheet__piece${promoted ? " scoresheet__piece--queen" : ""}`}
                style={reducedMotion ? { y: trackTravel } : { y: pawnY }}
              >
                <AnimatePresence initial={false} mode="wait">
                  <motion.span
                    key={promoted ? "queen" : "pawn"}
                    animate={{ opacity: 1, scale: 1 }}
                    className="scoresheet__piece-inner"
                    exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.72 }}
                    initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.72 }}
                    transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <ChessPiece
                      className="scoresheet__piece-svg"
                      name={promoted ? "queen" : "pawn"}
                    />
                  </motion.span>
                </AnimatePresence>
              </motion.div>
            </div>

            <ol className="scoresheet__entries">
              {education.map((entry, index) => {
                const isWritten = reducedMotion || index < revealedCount;

                return (
                  <motion.li
                    key={`${entry.school}-${entry.period}`}
                    animate={
                      isWritten
                        ? { opacity: 1, x: 0 }
                        : { opacity: 0.24, x: -16 }
                    }
                    className={`scoresheet__row${isWritten ? " scoresheet__row--written" : ""}`}
                    initial={reducedMotion ? false : { opacity: 0.24, x: -16 }}
                    transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                    viewport={{ once: true, amount: 0.2 }}
                    whileInView={reducedMotion ? {} : { opacity: 1, x: 0 }}
                  >
                    <span className="scoresheet__move-num">{c.moves[index]}</span>
                    <div className="scoresheet__row-body">
                      <div className="scoresheet__row-main">
                        <h3 className="scoresheet__school">{entry.school}</h3>
                        <p className="scoresheet__title">{entry.title}</p>
                      </div>
                      <span className="scoresheet__period">{entry.period}</span>
                    </div>
                  </motion.li>
                );
              })}

              {/* final promotion rank indicator */}
              <li
                aria-hidden="true"
                className={`scoresheet__promotion${promoted ? " scoresheet__promotion--active" : ""}`}
              >
                <span className="scoresheet__move-num">8th</span>
                <span className="scoresheet__promotion-label">
                  {promoted ? `${c.promotionLabel} · =Q` : "Promotion rank · =Q"}
                </span>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
