"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState, type CSSProperties } from "react";
import ChessPiece, { type PieceName } from "@/components/pieces/ChessPiece";
import { content, skills } from "@/data/content";

type SkillGroupName = keyof typeof skills;

const BOARD_SQUARES = Array.from({ length: 64 }, (_, index) => ({
  col: index % 8,
  row: Math.floor(index / 8),
}));

const TRANSITION_SQUARES = Array.from({ length: 8 }, (_, index) => index);

const ENTRY_OFFSETS = {
  left: { x: -34, y: 0 },
  right: { x: 34, y: 0 },
  up: { x: 0, y: 32 },
  "diag-left": { x: -28, y: 26 },
  "diag-right": { x: 28, y: 26 },
} as const;

type SkillPanelProps = {
  group: SkillGroupName;
  items: readonly string[];
  index: number;
  reducedMotion: boolean;
};

function SkillPanel({ group, items, index, reducedMotion }: SkillPanelProps) {
  const [active, setActive] = useState(false);
  const meta = content.skills.groupMeta[group];
  const offset = ENTRY_OFFSETS[meta.enter];

  return (
    <motion.article
      className={`skill-panel skill-panel--${meta.span}${active ? " skill-panel--active" : ""}`}
      initial={reducedMotion ? false : { opacity: 0, x: offset.x, y: offset.y }}
      onBlurCapture={(event) => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setActive(false);
        }
      }}
      onFocusCapture={() => setActive(true)}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setActive(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setActive(false);
      }}
      onClick={() => setActive((current) => !current)}
      transition={{
        duration: 0.56,
        delay: (index % 3) * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      viewport={{ once: true, amount: 0.14 }}
      whileInView={reducedMotion ? {} : { opacity: 1, x: 0, y: 0 }}
    >
      <div className="skill-panel__head">
        <span aria-hidden="true" className="skill-panel__icon-wrap">
          <ChessPiece className="skill-panel__icon" name={meta.icon as PieceName} />
        </span>
        <div className="skill-panel__title-wrap">
          <h3 className="skill-panel__title">{group}</h3>
          <span className="skill-panel__count">{items.length}</span>
        </div>
      </div>

      <ul aria-label={`${group} skills`} className="skill-panel__tiles">
        {items.map((skill, tileIndex) => (
          <li
            key={skill}
            className="skill-tile"
            style={{ "--tile-i": tileIndex } as CSSProperties}
          >
            <span>{skill}</span>
          </li>
        ))}
      </ul>
    </motion.article>
  );
}

export default function Skills() {
  const c = content.skills;
  const reducedMotion = useReducedMotion() ?? false;
  const entries = Object.entries(skills) as Array<[SkillGroupName, readonly string[]]>;

  return (
    <section
      aria-label={c.sectionLabel}
      className="skills"
      data-surface="light"
      id="skills"
    >
      {/* top transition strip from #262421 More Projects */}
      <div aria-hidden="true" className="skills__transition-strip">
        {TRANSITION_SQUARES.map((index) => (
          <motion.span
            key={index}
            className={`skills__transition-square${index % 2 === 0 ? " skills__transition-square--dark" : ""}`}
            initial={reducedMotion ? false : { opacity: 1, scaleY: 1 }}
            transition={{
              duration: 0.45,
              delay: index * 0.04,
              ease: [0.22, 1, 0.36, 1],
            }}
            viewport={{ once: true, amount: 0.25 }}
            whileInView={reducedMotion ? {} : { opacity: 0, scaleY: 0 }}
          />
        ))}
      </div>

      {/* large softened green chessboard background */}
      <div aria-hidden="true" className="skills__board">
        {BOARD_SQUARES.map(({ col, row }) => (
          <span
            key={`${col}-${row}`}
            className={`skills__square${(col + row) % 2 === 0 ? " skills__square--green" : " skills__square--cream"}`}
          />
        ))}
      </div>
      <div aria-hidden="true" className="skills__board-veil" />

      <div className="skills__inner">
        <header className="skills__header">
          <motion.p
            className="skills__eyebrow"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            transition={{ duration: 0.35 }}
            viewport={{ once: true, amount: 0.4 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            {c.eyebrow}
          </motion.p>
          <motion.h2
            className="skills__heading"
            initial={reducedMotion ? false : { opacity: 0, y: 22 }}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true, amount: 0.4 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            {c.heading}
          </motion.h2>
          <motion.p
            className="skills__subtitle"
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            viewport={{ once: true, amount: 0.4 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            {c.subtitle}
          </motion.p>
        </header>

        <div className="skills__grid">
          {entries.map(([group, items], index) => (
            <SkillPanel
              key={group}
              group={group}
              index={index}
              items={items}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
