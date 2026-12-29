"use client";

import { ArrowUpRight } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import ChessPiece from "@/components/pieces/ChessPiece";

type CursorMode = "default" | "link" | "view" | "knight";

export default function CustomCursor() {
  const reduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const [overLightSurface, setOverLightSurface] = useState(false);
  const [overFormField, setOverFormField] = useState(false);
  const [overNativeCursor, setOverNativeCursor] = useState(false);
  const pointerCoordsRef = useRef({ x: -100, y: -100 });
  const pointerX = useMotionValue(-100);
  const pointerY = useMotionValue(-100);
  const ringX = useSpring(pointerX, { stiffness: 420, damping: 34, mass: 0.35 });
  const ringY = useSpring(pointerY, { stiffness: 420, damping: 34, mass: 0.35 });
  const pressScale = useSpring(1, { stiffness: 520, damping: 28, mass: 0.25 });

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncEnabled = () => {
      const shouldEnable = finePointer.matches && !reducedMotionQuery.matches;
      setEnabled(shouldEnable);
      document.body.classList.toggle("cursor-active", shouldEnable);
    };

    syncEnabled();
    finePointer.addEventListener("change", syncEnabled);
    reducedMotionQuery.addEventListener("change", syncEnabled);

    return () => {
      finePointer.removeEventListener("change", syncEnabled);
      reducedMotionQuery.removeEventListener("change", syncEnabled);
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

      const nativeCursor = Boolean(target.closest('[data-cursor="native"]'));
      setOverNativeCursor((current) => (current === nativeCursor ? current : nativeCursor));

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
    };

    const handlePointerMove = (event: PointerEvent) => {
      pointerCoordsRef.current = { x: event.clientX, y: event.clientY };
      pointerX.set(event.clientX);
      pointerY.set(event.clientY);
      setVisible(true);
      syncCursorTarget(event.clientX, event.clientY, event.target);
    };

    const handleScroll = () => {
      const { x, y } = pointerCoordsRef.current;
      if (x < 0 || y < 0) return;
      syncCursorTarget(x, y);
    };

    const handlePointerDown = () => pressScale.set(0.84);
    const handlePointerUp = () => pressScale.set(1);
    const handlePointerLeave = () => {
      setVisible(false);
      pressScale.set(1);
    };
    const handlePointerEnter = () => setVisible(true);

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("blur", handlePointerLeave);
    document.documentElement.addEventListener("pointerleave", handlePointerLeave);
    document.documentElement.addEventListener("pointerenter", handlePointerEnter);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("blur", handlePointerLeave);
      document.documentElement.removeEventListener("pointerleave", handlePointerLeave);
      document.documentElement.removeEventListener("pointerenter", handlePointerEnter);
    };
  }, [enabled, pointerX, pointerY, pressScale]);

  if (!enabled || reduceMotion) return null;

  const showRing = visible && !overFormField && !overNativeCursor;
  const showDot = showRing && mode !== "view" && mode !== "knight";

  return (
    <>
      <motion.div
        aria-hidden="true"
        className={`custom-cursor-ring custom-cursor-ring--${mode}${overLightSurface ? " custom-cursor-ring--light" : ""}`}
        style={{
          x: ringX,
          y: ringY,
          scale: pressScale,
          opacity: showRing ? 1 : 0,
        }}
      >
        {mode === "view" && (
          <>
            <span className="custom-cursor-corner custom-cursor-corner--tl" />
            <span className="custom-cursor-corner custom-cursor-corner--tr" />
            <span className="custom-cursor-corner custom-cursor-corner--bl" />
            <span className="custom-cursor-corner custom-cursor-corner--br" />
            <ArrowUpRight className="custom-cursor-arrow" size={16} strokeWidth={2} />
          </>
        )}
        {mode === "knight" && <ChessPiece className="custom-cursor-knight" name="knight" />}
      </motion.div>
      <motion.div
        aria-hidden="true"
        className={`custom-cursor-dot${overLightSurface ? " custom-cursor-dot--light" : ""}${mode === "link" ? " custom-cursor-dot--link" : ""}`}
        style={{
          x: pointerX,
          y: pointerY,
          opacity: showDot ? 1 : 0,
        }}
      />
    </>
  );
}
