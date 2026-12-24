"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import ChessPiece from "@/components/pieces/ChessPiece";
import { content } from "@/data/content";

type CursorMode = "default" | "link" | "view" | "knight";

export default function CustomCursor() {
  const reduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const [overLightSurface, setOverLightSurface] = useState(false);
  const [overFormField, setOverFormField] = useState(false);
  const pointerCoordsRef = useRef({ x: -100, y: -100 });
  const pointerX = useMotionValue(-100);
  const pointerY = useMotionValue(-100);
  const ringX = useSpring(pointerX, { stiffness: 420, damping: 34, mass: 0.35 });
  const ringY = useSpring(pointerY, { stiffness: 420, damping: 34, mass: 0.35 });
  const ringScale = useSpring(1, { stiffness: 300, damping: 24, mass: 0.3 });

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncEnabled = () => {
      const shouldEnable = finePointer.matches && !reducedMotion.matches;
      setEnabled(shouldEnable);
      document.body.classList.toggle("cursor-active", shouldEnable);
    };

    syncEnabled();
    finePointer.addEventListener("change", syncEnabled);
    reducedMotion.addEventListener("change", syncEnabled);

    return () => {
      finePointer.removeEventListener("change", syncEnabled);
      reducedMotion.removeEventListener("change", syncEnabled);
      document.body.classList.remove("cursor-active");
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const syncCursorTarget = (x: number, y: number, explicitTarget?: EventTarget | null) => {
      const target =
        explicitTarget instanceof Element ? explicitTarget : document.elementFromPoint(x, y);
      if (!(target instanceof Element)) return;

      const light = Boolean(target.closest('[data-surface="light"]'));
      setOverLightSurface((current) => (current === light ? current : light));

      const field = Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
      setOverFormField((current) => (current === field ? current : field));

      const nextMode: CursorMode = field
        ? "default"
        : target.closest('[data-cursor="view"]')
          ? "view"
          : target.closest('[data-cursor="knight"]')
            ? "knight"
            : target.closest("a[href], button")
              ? "link"
              : "default";

      setMode((current) => (current === nextMode ? current : nextMode));
      ringScale.set(
        field ? 0 : nextMode === "view" ? 1.38 : nextMode === "knight" ? 1.22 : nextMode === "link" ? 1.45 : 1,
      );
    };

    const handlePointerMove = (event: PointerEvent) => {
      pointerCoordsRef.current = { x: event.clientX, y: event.clientY };
      pointerX.set(event.clientX);
      pointerY.set(event.clientY);
      syncCursorTarget(event.clientX, event.clientY, event.target);
    };

    const handleScroll = () => {
      const { x, y } = pointerCoordsRef.current;
      if (x < 0 || y < 0) return;
      syncCursorTarget(x, y);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [enabled, pointerX, pointerY, ringScale]);

  if (!enabled || reduceMotion) return null;

  return (
    <>
      <motion.div
        aria-hidden="true"
        className={`custom-cursor-ring custom-cursor-ring--${mode}${overLightSurface ? " custom-cursor-ring--light" : ""}`}
        style={{ x: ringX, y: ringY, scale: ringScale, opacity: overFormField ? 0 : 1 }}
      >
        {mode === "view" && content.cursor.view}
        {mode === "knight" && <ChessPiece name="knight" />}
      </motion.div>
      <motion.div
        aria-hidden="true"
        className={`custom-cursor-dot${overLightSurface ? " custom-cursor-dot--light" : ""}`}
        style={{ x: pointerX, y: pointerY, opacity: overFormField ? 0 : 1 }}
      />
    </>
  );
}
