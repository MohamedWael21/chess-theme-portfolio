"use client";

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Hand,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import type { ProjectGallery, ProjectShot } from "@/data/projectScreenshots";

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
const ZOOM_STOPS = [1, 1.25, 1.5, 2, 2.5, 3, 4] as const;
const DOUBLE_CLICK_ZOOM = 2;
const HAND_AUTO_ZOOM = 1.5;
const KEY_PAN_STEP = 100;
const BUTTON_PAN_STEP = 130;
const SWIPE_THRESHOLD = 46;

type Offset = { x: number; y: number };
type Size = { width: number; height: number };
export type ViewerCursorMode = "grab" | "grabbing" | "zoom-in" | "zoom-out";

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function getContainedImageSize(container: Size, shot: ProjectShot): Size {
  if (container.width <= 0 || container.height <= 0) {
    return { width: 0, height: 0 };
  }
  const imgAspect = shot.width / Math.max(1, shot.height);
  const boxAspect = container.width / Math.max(1, container.height);
  if (imgAspect > boxAspect) {
    return {
      width: container.width,
      height: container.width / imgAspect,
    };
  }
  return {
    width: container.height * imgAspect,
    height: container.height,
  };
}

function getMaxOffsets(scale: number, container: Size, shot: ProjectShot): Offset {
  const base = getContainedImageSize(container, shot);
  const scaledW = base.width * scale;
  const scaledH = base.height * scale;
  return {
    x: Math.max(0, (scaledW - container.width) / 2),
    y: Math.max(0, (scaledH - container.height) / 2),
  };
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export type ScreenshotController = {
  scale: number;
  offset: Offset;
  handMode: boolean;
  isDragging: boolean;
  isPinching: boolean;
  isWheeling: boolean;
  isZoomed: boolean;
  hasTransform: boolean;
  canPanX: boolean;
  canPanY: boolean;
  cursorMode: ViewerCursorMode;
  announcement: string;
  viewportRef: RefObject<HTMLDivElement | null>;
  zoomIn: () => void;
  zoomOut: () => void;
  zoomTo: (nextScale: number, focalClientX?: number, focalClientY?: number) => void;
  reset: () => void;
  toggleHandMode: () => void;
  panBy: (dx: number, dy: number) => void;
  handlePointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  handlePointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  handlePointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  handleDoubleClick: (event: React.MouseEvent<HTMLDivElement>) => void;
};

type UseScreenshotControllerOptions = {
  shot: ProjectShot;
  allowWheelZoom: boolean;
  onSwipePrev?: () => void;
  onSwipeNext?: () => void;
};

export function useScreenshotController({
  shot,
  allowWheelZoom,
  onSwipePrev,
  onSwipeNext,
}: UseScreenshotControllerOptions): ScreenshotController {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState<Size>({ width: 0, height: 0 });
  const [scale, setScale] = useState(MIN_ZOOM);
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
  const [handMode, setHandMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isPinching, setIsPinching] = useState(false);
  const [isWheeling, setIsWheeling] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const scaleRef = useRef(scale);
  const offsetRef = useRef(offset);
  const sizeRef = useRef(containerSize);
  const shotRef = useRef(shot);
  const handModeRef = useRef(handMode);
  const wheelTimerRef = useRef<number | null>(null);
  const prevSrcRef = useRef(shot.src);

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originOffset: Offset;
    mode: "pan" | "swipe";
  } | null>(null);
  const pinchStartRef = useRef<{
    distance: number;
    startScale: number;
    startOffset: Offset;
    midX: number;
    midY: number;
  } | null>(null);

  scaleRef.current = scale;
  offsetRef.current = offset;
  sizeRef.current = containerSize;
  shotRef.current = shot;
  handModeRef.current = handMode;

  const clampOffset = useCallback((x: number, y: number, targetScale: number): Offset => {
    const max = getMaxOffsets(targetScale, sizeRef.current, shotRef.current);
    return {
      x: clamp(x, -max.x, max.x),
      y: clamp(y, -max.y, max.y),
    };
  }, []);

  const announce = useCallback((text: string) => {
    setAnnouncement(text);
  }, []);

  // Track viewport size accurately so pan bounds always match visible pixels
  useLayoutEffect(() => {
    const node = viewportRef.current;
    if (!node) return;

    const measure = () => {
      const rect = node.getBoundingClientRect();
      const next = { width: rect.width, height: rect.height };
      setContainerSize((prev) =>
        Math.abs(prev.width - next.width) < 0.5 && Math.abs(prev.height - next.height) < 0.5
          ? prev
          : next,
      );
      setOffset((prev) => {
        const max = getMaxOffsets(scaleRef.current, next, shotRef.current);
        const clamped = {
          x: clamp(prev.x, -max.x, max.x),
          y: clamp(prev.y, -max.y, max.y),
        };
        return clamped.x === prev.x && clamped.y === prev.y ? prev : clamped;
      });
    };

    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [shot.src]);

  // Reset zoom and pan cleanly when switching to a different screenshot
  useEffect(() => {
    if (prevSrcRef.current !== shot.src) {
      prevSrcRef.current = shot.src;
      setScale(MIN_ZOOM);
      setOffset({ x: 0, y: 0 });
      setHandMode(false);
      setIsDragging(false);
      setIsPinching(false);
      pointersRef.current.clear();
      dragStartRef.current = null;
      pinchStartRef.current = null;
    }
  }, [shot.src]);

  useEffect(() => {
    return () => {
      if (wheelTimerRef.current !== null) {
        window.clearTimeout(wheelTimerRef.current);
      }
    };
  }, []);

  const zoomTo = useCallback(
    (nextScaleRaw: number, focalClientX?: number, focalClientY?: number) => {
      const nextScale = clamp(Math.round(nextScaleRaw * 100) / 100, MIN_ZOOM, MAX_ZOOM);
      const prevScale = scaleRef.current;
      const prevOffset = offsetRef.current;

      let nextOffset: Offset = { x: 0, y: 0 };
      if (nextScale > MIN_ZOOM) {
        if (
          focalClientX !== undefined &&
          focalClientY !== undefined &&
          viewportRef.current
        ) {
          const rect = viewportRef.current.getBoundingClientRect();
          const px = focalClientX - (rect.left + rect.width / 2);
          const py = focalClientY - (rect.top + rect.height / 2);
          const ratio = nextScale / Math.max(0.01, prevScale);
          nextOffset = clampOffset(
            px - (px - prevOffset.x) * ratio,
            py - (py - prevOffset.y) * ratio,
            nextScale,
          );
        } else {
          const ratio = nextScale / Math.max(0.01, prevScale);
          nextOffset = clampOffset(
            prevOffset.x * ratio,
            prevOffset.y * ratio,
            nextScale,
          );
        }
      }

      setScale(nextScale);
      setOffset(nextOffset);
      if (nextScale <= MIN_ZOOM) {
        setHandMode(false);
      }
      announce(
        nextScale <= MIN_ZOOM
          ? "Reset to fit screen (100%)"
          : `Zoom ${Math.round(nextScale * 100)}%`,
      );
    },
    [announce, clampOffset],
  );

  const zoomIn = useCallback(() => {
    const current = scaleRef.current;
    const nextStop = ZOOM_STOPS.find((stop) => stop > current + 0.02);
    zoomTo(nextStop ?? MAX_ZOOM);
  }, [zoomTo]);

  const zoomOut = useCallback(() => {
    const current = scaleRef.current;
    const prevStop = [...ZOOM_STOPS].reverse().find((stop) => stop < current - 0.02);
    zoomTo(prevStop ?? MIN_ZOOM);
  }, [zoomTo]);

  const reset = useCallback(() => {
    setScale(MIN_ZOOM);
    setOffset({ x: 0, y: 0 });
    setHandMode(false);
    announce("Reset to fit screen (100%)");
  }, [announce]);

  const toggleHandMode = useCallback(() => {
    if (handModeRef.current) {
      setHandMode(false);
      announce("Hand pan tool off");
      return;
    }
    setHandMode(true);
    if (scaleRef.current <= MIN_ZOOM) {
      setScale(HAND_AUTO_ZOOM);
      setOffset({ x: 0, y: 0 });
      announce(`Hand pan tool enabled, zoomed to ${Math.round(HAND_AUTO_ZOOM * 100)}%`);
    } else {
      announce("Hand pan tool enabled");
    }
  }, [announce]);

  const panBy = useCallback(
    (dx: number, dy: number) => {
      const current = offsetRef.current;
      setOffset(clampOffset(current.x + dx, current.y + dy, scaleRef.current));
    },
    [clampOffset],
  );

  // Wheel zoom around cursor (respects inline page scroll unless Ctrl/Meta or zoomed)
  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;

    const handleWheel = (event: WheelEvent) => {
      const shouldZoom =
        event.ctrlKey ||
        event.metaKey ||
        allowWheelZoom ||
        scaleRef.current > MIN_ZOOM;

      if (!shouldZoom) return;

      event.preventDefault();
      event.stopPropagation();

      // Pinch gestures on trackpads emit smaller deltaY with ctrlKey
      const intensity = event.ctrlKey || event.metaKey ? 0.008 : 0.0022;
      const factor = Math.exp(-event.deltaY * intensity);
      const nextScale = clamp(scaleRef.current * factor, MIN_ZOOM, MAX_ZOOM);

      setIsWheeling(true);
      if (wheelTimerRef.current !== null) {
        window.clearTimeout(wheelTimerRef.current);
      }
      wheelTimerRef.current = window.setTimeout(() => {
        setIsWheeling(false);
        wheelTimerRef.current = null;
      }, 140);

      zoomTo(nextScale, event.clientX, event.clientY);
    };

    node.addEventListener("wheel", handleWheel, { passive: false });
    return () => node.removeEventListener("wheel", handleWheel);
  }, [allowWheelZoom, zoomTo]);

  const handlePointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    // Ignore clicks on floating overlay buttons inside the viewport
    if (event.target instanceof Element && event.target.closest("button")) {
      return;
    }
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const node = viewportRef.current;
    if (!node) return;

    try {
      node.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events without active pointer id
    }

    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartRef.current = {
        distance: Math.max(1, dist),
        startScale: scaleRef.current,
        startOffset: offsetRef.current,
        midX: (pts[0].x + pts[1].x) / 2,
        midY: (pts[0].y + pts[1].y) / 2,
      };
      dragStartRef.current = null;
      setIsDragging(false);
      setIsPinching(true);
      return;
    }

    const canPan = scaleRef.current > MIN_ZOOM || handModeRef.current;
    if (canPan) {
      dragStartRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originOffset: offsetRef.current,
        mode: "pan",
      };
      setIsDragging(true);
    } else if (event.pointerType === "touch") {
      dragStartRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        originOffset: offsetRef.current,
        mode: "swipe",
      };
    }
  }, []);

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!pointersRef.current.has(event.pointerId)) return;
      pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (pointersRef.current.size === 2 && pinchStartRef.current && viewportRef.current) {
        const pts = Array.from(pointersRef.current.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        const pinch = pinchStartRef.current;

        const nextScale = clamp(
          (pinch.startScale * dist) / pinch.distance,
          MIN_ZOOM,
          MAX_ZOOM,
        );
        const rect = viewportRef.current.getBoundingClientRect();
        const startPx = pinch.midX - (rect.left + rect.width / 2);
        const startPy = pinch.midY - (rect.top + rect.height / 2);
        const curPx = midX - (rect.left + rect.width / 2);
        const curPy = midY - (rect.top + rect.height / 2);
        const ratio = nextScale / Math.max(0.01, pinch.startScale);

        const nextOffset =
          nextScale <= MIN_ZOOM
            ? { x: 0, y: 0 }
            : clampOffset(
                curPx - (startPx - pinch.startOffset.x) * ratio,
                curPy - (startPy - pinch.startOffset.y) * ratio,
                nextScale,
              );

        setScale(nextScale);
        setOffset(nextOffset);
        return;
      }

      const drag = dragStartRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;

      if (drag.mode === "pan") {
        const dx = event.clientX - drag.startX;
        const dy = event.clientY - drag.startY;
        setOffset(clampOffset(drag.originOffset.x + dx, drag.originOffset.y + dy, scaleRef.current));
      }
    },
    [clampOffset],
  );

  const handlePointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragStartRef.current;
      if (
        drag &&
        drag.pointerId === event.pointerId &&
        drag.mode === "swipe" &&
        pointersRef.current.size === 1
      ) {
        const deltaX = event.clientX - drag.startX;
        const deltaY = event.clientY - drag.startY;
        if (Math.abs(deltaX) >= SWIPE_THRESHOLD && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
          if (deltaX < 0) onSwipeNext?.();
          else onSwipePrev?.();
        }
      }

      pointersRef.current.delete(event.pointerId);

      try {
        viewportRef.current?.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore if already released
      }

      if (pointersRef.current.size < 2) {
        pinchStartRef.current = null;
        setIsPinching(false);
      }
      if (dragStartRef.current?.pointerId === event.pointerId) {
        dragStartRef.current = null;
        setIsDragging(false);
      }
    },
    [onSwipeNext, onSwipePrev],
  );

  const handleDoubleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.target instanceof Element && event.target.closest("button")) {
        return;
      }
      if (scaleRef.current > MIN_ZOOM + 0.05) {
        reset();
      } else {
        zoomTo(DOUBLE_CLICK_ZOOM, event.clientX, event.clientY);
      }
    },
    [reset, zoomTo],
  );

  const maxOffsets = getMaxOffsets(scale, containerSize, shot);
  const isZoomed = scale > MIN_ZOOM + 0.001;
  const canPanX = maxOffsets.x > 1;
  const canPanY = maxOffsets.y > 1;
  const hasTransform = isZoomed || Math.abs(offset.x) > 0.5 || Math.abs(offset.y) > 0.5;

  const cursorMode: ViewerCursorMode = isDragging
    ? "grabbing"
    : handMode || isZoomed
      ? "grab"
      : scale >= MAX_ZOOM
        ? "zoom-out"
        : "zoom-in";

  return {
    scale,
    offset,
    handMode,
    isDragging,
    isPinching,
    isWheeling,
    isZoomed,
    hasTransform,
    canPanX,
    canPanY,
    cursorMode,
    announcement,
    viewportRef,
    zoomIn,
    zoomOut,
    zoomTo,
    reset,
    toggleHandMode,
    panBy,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleDoubleClick,
  };
}

type UseScreenshotKeyboardOptions = {
  enabled: boolean;
  controller: ScreenshotController;
  totalShots: number;
  safeIndex: number;
  onChangeIndex: (index: number) => void;
  onToggleFullscreen?: () => void;
  onEscape: () => void;
};

export function useScreenshotKeyboard({
  enabled,
  controller,
  totalShots,
  safeIndex,
  onChangeIndex,
  onToggleFullscreen,
  onEscape,
}: UseScreenshotKeyboardOptions) {
  const latestRef = useRef({
    controller,
    totalShots,
    safeIndex,
    onChangeIndex,
    onToggleFullscreen,
    onEscape,
  });
  latestRef.current = {
    controller,
    totalShots,
    safeIndex,
    onChangeIndex,
    onToggleFullscreen,
    onEscape,
  };

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const {
        controller: ctrl,
        totalShots: count,
        safeIndex: idx,
        onChangeIndex: changeIdx,
        onToggleFullscreen: toggleFs,
        onEscape: esc,
      } = latestRef.current;

      if (event.key === "Escape") {
        event.preventDefault();
        esc();
        return;
      }

      if (isEditableElement(event.target)) return;

      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        ctrl.zoomIn();
        return;
      }
      if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        ctrl.zoomOut();
        return;
      }
      if (event.key === "0") {
        event.preventDefault();
        ctrl.reset();
        return;
      }
      if (event.key.toLowerCase() === "h" && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        ctrl.toggleHandMode();
        return;
      }
      if (
        event.key.toLowerCase() === "f" &&
        !event.ctrlKey &&
        !event.metaKey &&
        toggleFs
      ) {
        event.preventDefault();
        toggleFs();
        return;
      }

      if (event.key === "[" && count > 1) {
        event.preventDefault();
        changeIdx((idx - 1 + count) % count);
        return;
      }
      if (event.key === "]" && count > 1) {
        event.preventDefault();
        changeIdx((idx + 1) % count);
        return;
      }

      if (ctrl.isZoomed && (ctrl.canPanX || ctrl.canPanY) && !event.shiftKey) {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          ctrl.panBy(KEY_PAN_STEP, 0);
          return;
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          ctrl.panBy(-KEY_PAN_STEP, 0);
          return;
        }
        if (event.key === "ArrowUp") {
          event.preventDefault();
          ctrl.panBy(0, KEY_PAN_STEP);
          return;
        }
        if (event.key === "ArrowDown") {
          event.preventDefault();
          ctrl.panBy(0, -KEY_PAN_STEP);
          return;
        }
      }

      if (event.key === "ArrowRight" && count > 1) {
        event.preventDefault();
        changeIdx((idx + 1) % count);
        return;
      }
      if (event.key === "ArrowLeft" && count > 1) {
        event.preventDefault();
        changeIdx((idx - 1 + count) % count);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [enabled]);
}

type ScreenshotToolbarProps = {
  controller: ScreenshotController;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  compact?: boolean;
  labels?: {
    zoomIn?: string;
    zoomOut?: string;
    reset?: string;
    hand?: string;
    fullscreen?: string;
    exitFullscreen?: string;
  };
};

export function ScreenshotToolbar({
  controller,
  isFullscreen = false,
  onToggleFullscreen,
  compact = false,
  labels,
}: ScreenshotToolbarProps) {
  const percent = Math.round(controller.scale * 100);
  const canZoomIn = controller.scale < MAX_ZOOM - 0.01;
  const canZoomOut = controller.scale > MIN_ZOOM + 0.01;

  return (
    <div
      aria-label="Screenshot view controls"
      className={`sv-toolbar${compact ? " sv-toolbar--compact" : ""}`}
      role="toolbar"
    >
      <div className="sv-toolbar__group">
        <button
          aria-label={labels?.zoomOut ?? "Zoom out"}
          className="sv-btn"
          disabled={!canZoomOut}
          onClick={controller.zoomOut}
          title="Zoom out (-)"
          type="button"
        >
          <ZoomOut aria-hidden="true" size={16} />
        </button>

        <button
          aria-label={`Current zoom ${percent}%. Click to reset view to 100%`}
          className="sv-zoom-readout"
          disabled={!controller.hasTransform}
          onClick={controller.reset}
          title="Reset to fit screen (0)"
          type="button"
        >
          {percent}%
        </button>

        <button
          aria-label={labels?.zoomIn ?? "Zoom in"}
          className="sv-btn"
          disabled={!canZoomIn}
          onClick={controller.zoomIn}
          title="Zoom in (+)"
          type="button"
        >
          <ZoomIn aria-hidden="true" size={16} />
        </button>
      </div>

      <span aria-hidden="true" className="sv-toolbar__sep" />

      <div className="sv-toolbar__group">
        <button
          aria-label={labels?.hand ?? "Move hand tool"}
          aria-pressed={controller.handMode}
          className={`sv-btn sv-btn--label${controller.handMode ? " sv-btn--active" : ""}`}
          onClick={controller.toggleHandMode}
          title="Move / Hand tool (H)"
          type="button"
        >
          <Hand aria-hidden="true" size={16} />
          <span className="sv-btn__text">Hand</span>
        </button>

        <button
          aria-label={labels?.reset ?? "Reset view to fit screen"}
          className="sv-btn"
          disabled={!controller.hasTransform}
          onClick={controller.reset}
          title="Fit screen (0)"
          type="button"
        >
          <RotateCcw aria-hidden="true" size={15} />
        </button>
      </div>

      {onToggleFullscreen && (
        <>
          <span aria-hidden="true" className="sv-toolbar__sep" />
          <button
            aria-label={
              isFullscreen
                ? (labels?.exitFullscreen ?? "Exit fullscreen")
                : (labels?.fullscreen ?? "Enter fullscreen")
            }
            aria-pressed={isFullscreen}
            className={`sv-btn sv-btn--label${isFullscreen ? " sv-btn--active" : ""}`}
            onClick={onToggleFullscreen}
            title={isFullscreen ? "Exit fullscreen (F / Esc)" : "Fullscreen (F)"}
            type="button"
          >
            {isFullscreen ? (
              <Minimize2 aria-hidden="true" size={16} />
            ) : (
              <Maximize2 aria-hidden="true" size={16} />
            )}
            <span className="sv-btn__text">
              {isFullscreen ? "Exit" : "Full"}
            </span>
          </button>
        </>
      )}
    </div>
  );
}

type ScreenshotStageProps = {
  shot: ProjectShot;
  alt: string;
  controller: ScreenshotController;
  className?: string;
  alwaysCaptureTouch?: boolean;
};

export function ScreenshotStage({
  shot,
  alt,
  controller,
  className = "",
  alwaysCaptureTouch = false,
}: ScreenshotStageProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const disableTransition =
    reducedMotion || controller.isDragging || controller.isPinching || controller.isWheeling;
  const touchAction =
    alwaysCaptureTouch || controller.isZoomed || controller.handMode ? "none" : "pan-y";
  const showPanPad = controller.isZoomed && (controller.canPanX || controller.canPanY);

  return (
    <div
      ref={controller.viewportRef}
      className={`sv-stage${controller.isDragging ? " sv-stage--dragging" : ""}${className ? ` ${className}` : ""}`}
      data-cursor="native"
      data-cursor-mode={controller.cursorMode}
      onDoubleClick={controller.handleDoubleClick}
      onPointerCancel={controller.handlePointerUp}
      onPointerDown={controller.handlePointerDown}
      onPointerMove={controller.handlePointerMove}
      onPointerUp={controller.handlePointerUp}
      style={{ touchAction }}
    >
      <div
        className="sv-canvas"
        style={{
          transform: `translate3d(${controller.offset.x}px, ${controller.offset.y}px, 0) scale(${controller.scale})`,
          transition: disableTransition
            ? "none"
            : "transform 200ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <img
          key={shot.src}
          alt={alt}
          className="sv-image"
          decoding="async"
          draggable={false}
          height={shot.height}
          src={shot.src}
          width={shot.width}
        />
      </div>

      {/* Subtle status pill when zoomed or hand mode active */}
      {(controller.isZoomed || controller.handMode) && (
        <div aria-hidden="true" className="sv-status-badge">
          <Hand size={12} />
          <span>
            {Math.round(controller.scale * 100)}% · Drag to move · Double-click to reset
          </span>
        </div>
      )}

      {/* Single-pointer / accessible pan pad (WCAG 2.2 AA alternative to dragging) */}
      {showPanPad && (
        <div
          aria-label="Pan controls"
          className="sv-pan-pad"
          data-cursor="native"
          role="group"
        >
          <button
            aria-label="Pan up"
            className="sv-pan-btn sv-pan-btn--up"
            disabled={!controller.canPanY}
            onClick={() => controller.panBy(0, BUTTON_PAN_STEP)}
            type="button"
          >
            <ArrowUp aria-hidden="true" size={14} />
          </button>
          <button
            aria-label="Pan left"
            className="sv-pan-btn sv-pan-btn--left"
            disabled={!controller.canPanX}
            onClick={() => controller.panBy(BUTTON_PAN_STEP, 0)}
            type="button"
          >
            <ArrowLeft aria-hidden="true" size={14} />
          </button>
          <button
            aria-label="Center and reset screenshot"
            className="sv-pan-btn sv-pan-btn--center"
            onClick={controller.reset}
            title="Reset view (0)"
            type="button"
          >
            <RotateCcw aria-hidden="true" size={12} />
          </button>
          <button
            aria-label="Pan right"
            className="sv-pan-btn sv-pan-btn--right"
            disabled={!controller.canPanX}
            onClick={() => controller.panBy(-BUTTON_PAN_STEP, 0)}
            type="button"
          >
            <ArrowRight aria-hidden="true" size={14} />
          </button>
          <button
            aria-label="Pan down"
            className="sv-pan-btn sv-pan-btn--down"
            disabled={!controller.canPanY}
            onClick={() => controller.panBy(0, -BUTTON_PAN_STEP)}
            type="button"
          >
            <ArrowDown aria-hidden="true" size={14} />
          </button>
        </div>
      )}

      <span aria-live="polite" className="sr-only">
        {controller.announcement}
      </span>
    </div>
  );
}

type ScreenshotFullscreenOverlayProps = {
  open: boolean;
  projectName: string;
  slug: string;
  gallery: ProjectGallery;
  activeIndex: number;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
};

export function ScreenshotFullscreenOverlay({
  open,
  projectName,
  slug,
  gallery,
  activeIndex,
  onChangeIndex,
  onClose,
  returnFocusRef,
}: ScreenshotFullscreenOverlayProps) {
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const total = gallery.shots.length;
  const safeIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;
  const currentShot = gallery.shots[safeIndex];

  const handlePrev = useCallback(() => {
    if (total > 1) onChangeIndex((safeIndex - 1 + total) % total);
  }, [onChangeIndex, safeIndex, total]);

  const handleNext = useCallback(() => {
    if (total > 1) onChangeIndex((safeIndex + 1) % total);
  }, [onChangeIndex, safeIndex, total]);

  const controller = useScreenshotController({
    shot: currentShot ?? gallery.shots[0],
    allowWheelZoom: true,
    onSwipePrev: handlePrev,
    onSwipeNext: handleNext,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset zoom/pan when overlay closes so next open always starts fit-to-screen
  useEffect(() => {
    if (!open) {
      controller.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Preload adjacent screenshots
  useEffect(() => {
    if (!open || total < 2) return;
    const preload = [
      gallery.shots[(safeIndex + 1) % total]?.src,
      gallery.shots[(safeIndex - 1 + total) % total]?.src,
    ];
    preload.forEach((src) => {
      if (!src) return;
      const img = new Image();
      img.src = src;
    });
  }, [gallery.shots, open, safeIndex, total]);

  // Body scroll lock & focus management
  useEffect(() => {
    if (!open) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const raf = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleTab);
    return () => {
      window.cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleTab);
      (returnFocusRef?.current ?? previouslyFocused)?.focus();
    };
  }, [open, returnFocusRef]);

  useScreenshotKeyboard({
    enabled: open,
    controller,
    totalShots: total,
    safeIndex,
    onChangeIndex,
    onToggleFullscreen: onClose,
    onEscape: onClose,
  });

  if (!mounted || !open || !currentShot) return null;

  return createPortal(
    <div
      ref={dialogRef}
      aria-label={`${projectName} fullscreen screenshot preview`}
      aria-modal="true"
      className="sv-fs-overlay"
      role="dialog"
    >
      <header className="sv-fs-header">
        <div className="sv-fs-title-wrap">
          <p className="sv-fs-meta">
            {slug} · Screen {safeIndex + 1} / {total}
          </p>
          <h2 className="sv-fs-title">{projectName}</h2>
        </div>

        <div className="sv-fs-header-actions">
          <ScreenshotToolbar
            compact
            controller={controller}
            isFullscreen
            onToggleFullscreen={onClose}
          />
          <button
            ref={closeBtnRef}
            aria-label="Close fullscreen preview"
            className="sv-fs-close"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </div>
      </header>

      <div className="sv-fs-body">
        <ScreenshotStage
          alwaysCaptureTouch
          alt={`${projectName} screenshot ${safeIndex + 1} of ${total}`}
          className="sv-fs-stage"
          controller={controller}
          shot={currentShot}
        />

        {total > 1 && (
          <>
            <button
              aria-label="Previous screenshot"
              className="sv-fs-nav sv-fs-nav--prev"
              onClick={handlePrev}
              type="button"
            >
              <ChevronLeft aria-hidden="true" size={24} />
            </button>
            <button
              aria-label="Next screenshot"
              className="sv-fs-nav sv-fs-nav--next"
              onClick={handleNext}
              type="button"
            >
              <ChevronRight aria-hidden="true" size={24} />
            </button>
          </>
        )}
      </div>

      <footer className="sv-fs-footer">
        {total > 1 && (
          <div
            aria-label={`${projectName} screenshots`}
            className="sv-fs-thumbs"
            role="tablist"
          >
            {gallery.shots.map((shot, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={shot.src}
                  aria-label={`View screenshot ${idx + 1} of ${total}`}
                  aria-selected={isActive}
                  className={`sv-fs-thumb${isActive ? " sv-fs-thumb--active" : ""}`}
                  onClick={() => onChangeIndex(idx)}
                  role="tab"
                  type="button"
                >
                  <img
                    alt=""
                    aria-hidden="true"
                    className="sv-fs-thumb-img"
                    decoding="async"
                    height={shot.height}
                    loading="lazy"
                    src={shot.src}
                    width={shot.width}
                  />
                  <span aria-hidden="true" className="sv-fs-thumb-num">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>
        )}
        <p className="sv-fs-hint">
          Scroll or +/- zoom · Drag or H to move · Double-click 200% · Arrows pan/browse · Esc exit
        </p>
      </footer>
    </div>,
    document.body,
  );
}
