"use client";

import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import ChessPiece from "@/components/pieces/ChessPiece";
import { content } from "@/data/content";

// ─── types ───────────────────────────────────────────────────────────────────

type PieceName = "queen" | "bishop" | "rook" | "king" | "pawn" | "knight";

type PieceConfig = {
  piece: PieceName;
  depth: 0 | 1 | 2;
  top: string;
  left: string;
  size: string;
  opacity: number;
  rotate: number;
};

// ─── constants ────────────────────────────────────────────────────────────────

const PIECE_CONFIGS: PieceConfig[] = [
  { piece: "queen",  depth: 0, top: "8%",  left: "4%",  size: "9rem",   opacity: 0.045, rotate: -18 },
  { piece: "bishop", depth: 0, top: "72%", left: "88%", size: "11rem",  opacity: 0.04,  rotate: 14  },
  { piece: "rook",   depth: 0, top: "55%", left: "2%",  size: "8rem",   opacity: 0.04,  rotate: 8   },
  { piece: "king",   depth: 1, top: "14%", left: "78%", size: "7rem",   opacity: 0.07,  rotate: 22  },
  { piece: "pawn",   depth: 1, top: "80%", left: "18%", size: "5.5rem", opacity: 0.07,  rotate: -12 },
  { piece: "bishop", depth: 1, top: "38%", left: "92%", size: "6.5rem", opacity: 0.065, rotate: -8  },
  { piece: "rook",   depth: 2, top: "6%",  left: "56%", size: "5rem",   opacity: 0.11,  rotate: 30  },
  { piece: "pawn",   depth: 2, top: "88%", left: "72%", size: "4.5rem", opacity: 0.09,  rotate: -20 },
];

const PARALLAX_RANGES = [54, 126, 216] as const;
const MINI_BOARD      = Array.from({ length: 16 }, (_, i) => i);
const FLIP_SQUARES    = Array.from({ length: 8  }, (_, i) => i);
const FACT_PIECES: PieceName[] = ["bishop", "rook", "knight"];

// ─── count-up hook (re-runs every time active flips true) ────────────────────

function useCountUp(target: string, active: boolean, reduced: boolean): string {
  const [display, setDisplay] = useState(reduced ? target : "0");
  const frameRef = useRef<number>(0);

  useEffect(() => {
    if (reduced) { setDisplay(target); return; }
    if (!active) {
      // reset so next entry starts from 0
      setDisplay("0");
      return;
    }

    const numeric  = parseFloat(target);
    const decimal  = target.includes(".");
    const duration = 1400; // ms
    const startAt  = performance.now();

    const tick = (now: number) => {
      const t       = Math.min((now - startAt) / duration, 1);
      const eased   = 1 - Math.pow(1 - t, 3);
      const val     = numeric * eased;
      setDisplay(decimal ? val.toFixed(2) : String(Math.round(val)));
      if (t < 1) frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [active, reduced, target]);

  return display;
}

// ─── single animated word ─────────────────────────────────────────────────────

type WordProps = {
  word: string;
  index: number;
  total: number;
  paraProgress: ReturnType<typeof useScroll>["scrollYProgress"];
  reduced: boolean;
};

function AnimatedWord({ word, index, total, paraProgress, reduced }: WordProps) {
  const start   = index / total;
  const end     = Math.min((index + 1) / total + 0.04, 1);
  const opacity = useTransform(paraProgress, [start, end], [0.72, 1]);
  return (
    <motion.span className="about__text-word" style={reduced ? {} : { opacity }}>
      {word}{" "}
    </motion.span>
  );
}

// ─── fact square ──────────────────────────────────────────────────────────────

type FactProps = {
  value: string;
  label: string;
  piece: PieceName;
  index: number;
  visible: boolean;
  reduced: boolean;
};

function FactSquare({ value, label, piece, index, visible, reduced }: FactProps) {
  const display = useCountUp(value, visible, reduced);
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      className="about__fact"
      data-hovered={hovered}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
    >
      <motion.div
        className="about__fact-piece"
        animate={
          hovered && !reduced
            ? { y: [0, -10, 0], transition: { duration: 0.42, ease: "easeInOut" } }
            : {}
        }
        aria-hidden="true"
      >
        <ChessPiece name={piece} className="about__fact-piece-svg" />
      </motion.div>

      <motion.span
        className="about__fact-value"
        initial={reduced ? false : { opacity: 0, y: 14 }}
        animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        transition={{ duration: 0.5, delay: 0.1 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
      >
        {display}
      </motion.span>

      <span className="about__fact-label">{label}</span>
    </motion.div>
  );
}

// ─── floating background piece ───────────────────────────────────────────────

type FloatingPieceProps = {
  config: PieceConfig;
  sectionProgress: MotionValue<number>;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  reduced: boolean;
};

function FloatingPiece({
  config,
  sectionProgress,
  pointerX,
  pointerY,
  reduced,
}: FloatingPieceProps) {
  const range = PARALLAX_RANGES[config.depth];
  const parallaxY = useTransform(sectionProgress, [0, 1], [-range, range]);
  const tiltFactor = 8 * (1 + config.depth * 0.4);
  const tiltX = useTransform(pointerY, [0, 1], [tiltFactor, -tiltFactor]);
  const tiltY = useTransform(pointerX, [0, 1], [-tiltFactor, tiltFactor]);

  return (
    <motion.div
      aria-hidden="true"
      className="about__bg-piece"
      style={{
        top: config.top,
        left: config.left,
        width: config.size,
        height: config.size,
        opacity: config.opacity,
        y: reduced ? 0 : parallaxY,
        rotate: config.rotate,
        rotateX: reduced ? 0 : tiltX,
        rotateY: reduced ? 0 : tiltY,
      }}
    >
      <ChessPiece name={config.piece} className="about__bg-piece-svg" />
    </motion.div>
  );
}

// ─── main component ───────────────────────────────────────────────────────────

export default function About() {
  const c       = content.about;
  const reduced = useReducedMotion() ?? false;

  const sectionRef  = useRef<HTMLElement>(null);
  const headingRef  = useRef<HTMLHeadingElement>(null);
  const eyebrowRef  = useRef<HTMLParagraphElement>(null);
  const factsRef    = useRef<HTMLDivElement>(null);
  const cardRef     = useRef<HTMLDivElement>(null);

  // — no `once: true` → animations re-run every time element re-enters view —
  const headingInView = useInView(headingRef,  { margin: "-10% 0px -10% 0px" });
  const eyebrowInView = useInView(eyebrowRef,  { margin: "-10% 0px -10% 0px" });
  const factsInView   = useInView(factsRef,    { margin: "-5%  0px -5%  0px" });
  const cardInView    = useInView(cardRef,     { margin: "-5%  0px -5%  0px" });

  const [showBgPieces, setShowBgPieces] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 681px)");
    const sync = () => setShowBgPieces(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // parallax: pure MotionValue scroll progress — zero React re-renders on scroll
  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // pointer position (normalised 0–1) for tilt-away on bg pieces without re-renders
  const rawPointerX = useMotionValue(0.5);
  const rawPointerY = useMotionValue(0.5);
  const pointerX = useSpring(rawPointerX, { stiffness: 180, damping: 28, mass: 0.3 });
  const pointerY = useSpring(rawPointerY, { stiffness: 180, damping: 28, mass: 0.3 });

  // card 3-D tilt
  const cardTiltX = useSpring(0, { stiffness: 180, damping: 24 });
  const cardTiltY = useSpring(0, { stiffness: 180, damping: 24 });

  // word-by-word paragraph brightening
  const { scrollYProgress: paraProgress } = useScroll({
    target:  sectionRef,
    offset: ["start end", "center center"],
  });

  const words = c.text.split(" ");

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-label={c.sectionLabel}
      className="about"
      data-surface="light"
      onPointerMove={(e) => {
        if (reduced || !showBgPieces || e.pointerType !== "mouse") return;
        const rect = e.currentTarget.getBoundingClientRect();
        rawPointerX.set((e.clientX - rect.left) / rect.width);
        rawPointerY.set((e.clientY - rect.top) / rect.height);
      }}
      onPointerLeave={() => {
        rawPointerX.set(0.5);
        rawPointerY.set(0.5);
      }}
    >
      {/* ── transition strip ── */}
      <div className="about__flip-strip" aria-hidden="true">
        {FLIP_SQUARES.map((i) => (
          <motion.div
            key={i}
            className="about__flip-square"
            initial={reduced ? false : { rotateY: 0 }}
            whileInView={reduced ? {} : { rotateY: 180 }}
            viewport={{ margin: "-5% 0px" }}  /* no once — re-flips on re-entry */
            transition={{ duration: 0.55, delay: i * 0.055, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}
      </div>

      {/* ── background pieces (desktop/tablet only) ── */}
      {showBgPieces &&
        PIECE_CONFIGS.map((cfg, i) => (
          <FloatingPiece
            key={i}
            config={cfg}
            sectionProgress={sectionProgress}
            pointerX={pointerX}
            pointerY={pointerY}
            reduced={reduced}
          />
        ))}

      {/* ── main content ── */}
      <div className="about__inner">
        {/* left column */}
        <div className="about__copy">
          <motion.p
            ref={eyebrowRef}
            className="about__eyebrow"
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={eyebrowInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.35 }}
          >
            {c.eyebrow}
          </motion.p>

          <h2 ref={headingRef} className="about__heading">
            <motion.span
              className="about__heading-line"
              initial={reduced ? false : { opacity: 0, y: 40 }}
              animate={headingInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              {c.heading}
            </motion.span>
          </h2>

          {/* screen-reader text — always visible */}
          <p className="sr-only">{c.srSummary}</p>

          {/* word-by-word brightening — decorative, hidden from SR */}
          <p className="about__text" aria-hidden="true">
            {words.map((word, wi) => (
              <AnimatedWord
                key={wi}
                word={word}
                index={wi}
                total={words.length}
                paraProgress={paraProgress}
                reduced={reduced}
              />
            ))}
          </p>
        </div>

        {/* right column — card */}
        <div className="about__card-wrap">
          <motion.div
            ref={cardRef}
            className="about__card"
            style={reduced ? {} : { rotateX: cardTiltX, rotateY: cardTiltY, transformStyle: "preserve-3d" }}
            onPointerMove={(e) => {
              if (reduced || e.pointerType !== "mouse") return;
              const rect = e.currentTarget.getBoundingClientRect();
              cardTiltX.set(-((e.clientY - rect.top)  / rect.height - 0.5) * 14);
              cardTiltY.set( ((e.clientX - rect.left) / rect.width  - 0.5) * 18);
            }}
            onPointerLeave={() => { cardTiltX.set(0); cardTiltY.set(0); }}
            initial={reduced ? false : { opacity: 0, y: 24 }}
            animate={cardInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
          >
            <div className="about__card-board" aria-label={c.card.boardLabel} role="img">
              {MINI_BOARD.map((sq) => (
                <div key={sq} className="about__card-square" aria-hidden="true" />
              ))}
            </div>

            <div className="about__card-content">
              <div className="about__card-initials" aria-hidden="true">
                {c.card.initials}
              </div>
              <p className="about__card-name">{c.card.name}</p>
              <p className="about__card-meta">
                <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                  <circle cx="12" cy="9" r="2.5" />
                </svg>
                {c.card.location}
              </p>
              <ul className="about__card-langs" aria-label="Languages">
                {c.card.languages.map((lang) => (
                  <li key={lang} className="about__card-lang">{lang}</li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── facts ── */}
      <div ref={factsRef} className="about__facts">
        {c.facts.map((fact, i) => (
          <FactSquare
            key={fact.label}
            value={fact.value}
            label={fact.label}
            piece={FACT_PIECES[i]}
            index={i}
            visible={factsInView}
            reduced={reduced}
          />
        ))}
      </div>
    </section>
  );
}
