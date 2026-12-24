"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef, useState } from "react";
import ChessPiece from "@/components/pieces/ChessPiece";
import { content } from "@/data/content";

const squares = Array.from({ length: 24 }, (_, index) => index);
const sectionPieces = ["pawn", "rook", "knight", "bishop", "king", "rook", "queen"] as const;

export default function ScrollProgress() {
  const progressBarRef = useRef<HTMLDivElement>(null);
  const pieceTrackRef = useRef<HTMLDivElement>(null);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [activePieceIndex, setActivePieceIndex] = useState(0);
  const hasScrolledRef = useRef(false);
  const activePieceIndexRef = useRef(0);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const pawnX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const progressOpacity = useTransform(scrollYProgress, [0, 0.02], [0, 0.64]);

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const scrolled = progress > 0.001;
    if (hasScrolledRef.current !== scrolled) {
      hasScrolledRef.current = scrolled;
      setHasScrolled(scrolled);
    }

    const pieceIndex = Math.min(
      sectionPieces.length - 1,
      Math.floor(progress * (sectionPieces.length - 1) + 0.00001),
    );
    if (activePieceIndexRef.current !== pieceIndex) {
      activePieceIndexRef.current = pieceIndex;
      setActivePieceIndex(pieceIndex);
    }

    const bar = progressBarRef.current;
    if (bar) {
      bar.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
      bar.setAttribute("aria-valuetext", `${Math.round(progress * 100)}%`);
    }
  });

  const x = useTransform(pawnX, (progress) => {
    const width = pieceTrackRef.current?.clientWidth ?? 0;
    return progress * Math.max(0, width - 28);
  });

  return (
    <motion.div
      ref={progressBarRef}
      aria-label={content.progress.label}
      aria-hidden={!hasScrolled}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={0}
      className="scroll-progress"
      role="progressbar"
      style={{ opacity: progressOpacity }}
    >
      <div className="scroll-progress__squares" aria-hidden="true">
        {squares.map((square) => (
          <span key={square} className="scroll-progress__square" />
        ))}
      </div>
      <div ref={pieceTrackRef} className="scroll-progress__piece-track" aria-hidden="true">
        <motion.span className="scroll-progress__piece" style={{ x }}>
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              key={sectionPieces[activePieceIndex]}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.8, y: reducedMotion ? 0 : -3 }}
              initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.8, y: reducedMotion ? 0 : 3 }}
              transition={{ duration: reducedMotion ? 0.12 : 0.2 }}
            >
              <ChessPiece name={sectionPieces[activePieceIndex]} />
            </motion.span>
          </AnimatePresence>
        </motion.span>
      </div>
    </motion.div>
  );
}
