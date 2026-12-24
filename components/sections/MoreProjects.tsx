"use client";

import { ArrowUpRight, RotateCw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import ChessPiece, { type PieceName } from "@/components/pieces/ChessPiece";
import { content, moreProjects } from "@/data/content";

const HORIZONTAL_LINES = [0, 1, 2, 3];
const VERTICAL_LINES = [0, 1, 2, 3, 4];

const TILE_AREAS = [
  "more-tile--wide-top",
  "more-tile--hero",
  "more-tile--tall",
  "more-tile--sm-1",
  "more-tile--sm-2",
  "more-tile--wide-bottom",
] as const;

type BentoTileProps = {
  project: (typeof moreProjects)[number];
  piece: PieceName;
  areaClass: string;
  index: number;
  reducedMotion: boolean;
};

function GithubGlyph() {
  return (
    <svg
      aria-hidden="true"
      fill="currentColor"
      focusable="false"
      height="15"
      viewBox="0 0 24 24"
      width="15"
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function BentoTile({ project, piece, areaClass, index, reducedMotion }: BentoTileProps) {
  const [hovered, setHovered] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const isFlipped = hovered || pinnedOpen || focused;
  const c = content.moreProjects;

  return (
    <motion.div
      className={`more-tile ${areaClass}${isFlipped ? " more-tile--flipped" : ""}`}
      data-cursor="view"
      initial={reducedMotion ? false : { opacity: 0, y: -32, scale: 1.03 }}
      onBlurCapture={(event) => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setFocused(false);
        }
      }}
      onFocusCapture={(event) => {
        if (event.target instanceof Element && event.target.matches(":focus-visible")) {
          setFocused(true);
        }
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setHovered(false);
      }}
      transition={{
        duration: 0.52,
        delay: index * 0.075,
        ease: [0.22, 1, 0.36, 1],
      }}
      viewport={{ once: true, amount: 0.14 }}
      whileInView={reducedMotion ? {} : { opacity: 1, y: 0, scale: 1 }}
    >
      <div className="more-tile__perspective">
        <div className="more-tile__inner">
          {/* ── front face ── */}
          <div className="more-tile__face more-tile__face--front">
            <div className="more-tile__front-top">
              <span className="more-tile__number">{String(index + 1).padStart(2, "0")}</span>
              <span aria-hidden="true" className="more-tile__piece-badge">
                <ChessPiece className="more-tile__piece-svg" name={piece} />
              </span>
            </div>

            <div className="more-tile__front-body">
              <h3 className="more-tile__title">{project.name}</h3>
              <p className="more-tile__desc">{project.description}</p>
            </div>

            <div className="more-tile__front-foot">
              <button
                aria-expanded={isFlipped}
                aria-label={`${c.flipHint} for ${project.name}`}
                className="more-tile__toggle"
                onClick={() => setPinnedOpen((open) => !open)}
                type="button"
              >
                <RotateCw aria-hidden="true" size={14} />
                <span>{c.flipHint}</span>
              </button>
            </div>

            <div aria-hidden="true" className="more-tile__watermark">
              <ChessPiece className="more-tile__watermark-svg" name={piece} />
            </div>
          </div>

          {/* ── back face ── */}
          <div className="more-tile__face more-tile__face--back">
            <div className="more-tile__back-top">
              <span className="more-tile__back-label">{c.stackLabel}</span>
              <button
                aria-label={`${c.backHint} for ${project.name}`}
                className="more-tile__toggle more-tile__toggle--back"
                onClick={(event) => {
                  event.stopPropagation();
                  setPinnedOpen(false);
                  setHovered(false);
                  setFocused(false);
                  event.currentTarget.blur();
                }}
                type="button"
              >
                <RotateCw aria-hidden="true" size={14} />
              </button>
            </div>

            <h3 className="more-tile__back-title">{project.name}</h3>

            <ul aria-label={`${project.name} tech stack`} className="more-tile__stack">
              {project.stack.map((tech) => (
                <li key={tech} className="more-tile__tag">
                  {tech}
                </li>
              ))}
            </ul>

            <a
              aria-label={`${c.githubLabel}: ${project.name} (opens in a new tab)`}
              className="more-tile__link"
              data-cursor="view"
              href={project.repo}
              rel="noopener noreferrer"
              target="_blank"
            >
              <GithubGlyph />
              <span>{c.githubLabel}</span>
              <ArrowUpRight aria-hidden="true" size={15} />
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function MoreProjects() {
  const c = content.moreProjects;
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <section
      aria-label={c.sectionLabel}
      className="more"
      data-surface="dark"
      id="more"
    >
      {/* smooth color bridge from #302e2b Featured Projects */}
      <div aria-hidden="true" className="more__bridge" />

      {/* drawing board grid lines */}
      <div aria-hidden="true" className="more__grid-lines">
        {HORIZONTAL_LINES.map((row) => (
          <motion.span
            key={`h-${row}`}
            className="more__grid-line more__grid-line--h"
            initial={reducedMotion ? false : { scaleX: 0, opacity: 0 }}
            style={{ top: `${(row / 3) * 100}%` }}
            transition={{
              duration: 0.75,
              delay: row * 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
            viewport={{ once: true, amount: 0.1 }}
            whileInView={reducedMotion ? {} : { scaleX: 1, opacity: 1 }}
          />
        ))}
        {VERTICAL_LINES.map((col) => (
          <motion.span
            key={`v-${col}`}
            className="more__grid-line more__grid-line--v"
            initial={reducedMotion ? false : { scaleY: 0, opacity: 0 }}
            style={{ left: `${(col / 4) * 100}%` }}
            transition={{
              duration: 0.75,
              delay: 0.08 + col * 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            viewport={{ once: true, amount: 0.1 }}
            whileInView={reducedMotion ? {} : { scaleY: 1, opacity: 1 }}
          />
        ))}
      </div>

      <div className="more__inner">
        <header className="more__header">
          <motion.p
            className="more__eyebrow"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            transition={{ duration: 0.35 }}
            viewport={{ once: true, amount: 0.4 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            {c.eyebrow}
          </motion.p>
          <motion.h2
            className="more__heading"
            initial={reducedMotion ? false : { opacity: 0, y: 22 }}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true, amount: 0.4 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            {c.heading}
          </motion.h2>
        </header>

        <div className="more__bento">
          {moreProjects.map((project, index) => (
            <BentoTile
              key={project.name}
              areaClass={TILE_AREAS[index]}
              index={index}
              piece={c.pieces[index]}
              project={project}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
