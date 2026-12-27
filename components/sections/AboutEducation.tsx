"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import ChessPiece, { type PieceName } from "@/components/pieces/ChessPiece";
import { content, education } from "@/data/content";

const MINI_BOARD = Array.from({ length: 16 }, (_, i) => i);
const FACT_PIECES: PieceName[] = ["bishop", "rook", "knight"];

function useCountUp(target: string, active: boolean, reduced: boolean): string {
  const [display, setDisplay] = useState(reduced ? target : target);
  const frameRef = useRef<number>(0);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (reduced) {
      setDisplay(target);
      return;
    }
    if (!active || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const numeric = parseFloat(target);
    const decimal = target.includes(".");
    const duration = 900;
    const startAt = performance.now();

    const tick = (now: number) => {
      const t = Math.min((now - startAt) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = numeric * eased;
      setDisplay(decimal ? val.toFixed(2) : String(Math.round(val)));
      if (t < 1) frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [active, reduced, target]);

  return display;
}

type FactCellProps = {
  value: string;
  label: string;
  piece: PieceName;
  active: boolean;
  reduced: boolean;
};

function FactCell({ value, label, piece, active, reduced }: FactCellProps) {
  const display = useCountUp(value, active, reduced);

  return (
    <div className="ae-fact">
      <span aria-hidden="true" className="ae-fact__piece">
        <ChessPiece className="ae-fact__piece-svg" name={piece} />
      </span>
      <span className="ae-fact__value">{display}</span>
      <span className="ae-fact__label">{label}</span>
    </div>
  );
}

export default function AboutEducation() {
  const c = content.about;
  const reduced = useReducedMotion() ?? false;
  const factsRef = useRef<HTMLDivElement>(null);
  const factsInView = useInView(factsRef, { once: true, amount: 0.35 });

  return (
    <section
      aria-label={c.sectionLabel}
      className="about-edu"
      data-surface="light"
      id="about"
    >
      {/* crisp board edge transitioning from dark Projects section */}
      <div aria-hidden="true" className="about-edu__top-strip">
        {Array.from({ length: 8 }, (_, i) => (
          <span
            key={i}
            className={`about-edu__strip-sq${i % 2 === 0 ? " about-edu__strip-sq--green" : ""}`}
          />
        ))}
      </div>

      <div className="about-edu__inner">
        <header className="about-edu__header">
          <motion.p
            className="about-edu__eyebrow"
            initial={reduced ? false : { opacity: 0, y: 8 }}
            transition={{ duration: 0.32 }}
            viewport={{ once: true, amount: 0.4 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            {c.eyebrow}
          </motion.p>
          <motion.h2
            className="about-edu__heading"
            initial={reduced ? false : { opacity: 0, y: 18 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true, amount: 0.4 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            {c.heading}
          </motion.h2>
          <motion.p
            className="about-edu__subtitle"
            initial={reduced ? false : { opacity: 0, y: 12 }}
            transition={{ duration: 0.42, delay: 0.06 }}
            viewport={{ once: true, amount: 0.4 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            {c.subtitle}
          </motion.p>
        </header>

        <div className="about-edu__grid">
          {/* ── Left: compact bio + identity card + 3 facts ── */}
          <motion.div
            className="about-edu__bio-col"
            initial={reduced ? false : { opacity: 0, y: 18 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true, amount: 0.2 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            <div className="ae-profile">
              <div
                aria-label={c.card.boardLabel}
                className="ae-profile__board"
                role="img"
              >
                {MINI_BOARD.map((sq) => (
                  <span
                    key={sq}
                    aria-hidden="true"
                    className="ae-profile__sq"
                  />
                ))}
                <span aria-hidden="true" className="ae-profile__initials">
                  {c.card.initials}
                </span>
              </div>

              <div className="ae-profile__info">
                <p className="ae-profile__name">{c.card.name}</p>
                <p className="ae-profile__loc">{c.card.location}</p>
                <ul aria-label="Languages" className="ae-profile__langs">
                  {c.card.languages.map((lang) => (
                    <li key={lang} className="ae-profile__lang">
                      {lang}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="about-edu__text">{c.text}</p>

            <div ref={factsRef} className="ae-facts">
              {c.facts.map((fact, idx) => (
                <FactCell
                  key={fact.label}
                  active={factsInView}
                  label={fact.label}
                  piece={FACT_PIECES[idx]}
                  reduced={reduced}
                  value={fact.value}
                />
              ))}
            </div>
          </motion.div>

          {/* ── Right: compact education timeline ── */}
          <motion.div
            className="about-edu__edu-col"
            initial={reduced ? false : { opacity: 0, y: 20 }}
            transition={{
              duration: 0.5,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            viewport={{ once: true, amount: 0.2 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            <h3 className="ae-edu__heading">{c.educationHeading}</h3>
            <ol className="ae-timeline">
              {education.map((entry) => (
                <li
                  key={`${entry.school}-${entry.period}`}
                  className="ae-timeline__item"
                >
                  <span aria-hidden="true" className="ae-timeline__node">
                    <ChessPiece
                      className="ae-timeline__piece"
                      name={entry.piece}
                    />
                  </span>
                  <div className="ae-timeline__card">
                    <div className="ae-timeline__top">
                      <span className="ae-timeline__period">
                        {entry.period}
                      </span>
                      <span className="ae-timeline__status">
                        {String(entry.status)}
                      </span>
                    </div>
                    <h4 className="ae-timeline__school">{entry.school}</h4>
                    <p className="ae-timeline__title">{entry.title}</p>
                  </div>
                </li>
              ))}
            </ol>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
