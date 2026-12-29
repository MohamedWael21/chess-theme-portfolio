"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import {
  ScreenshotFullscreenOverlay,
  ScreenshotStage,
  ScreenshotToolbar,
  useScreenshotController,
} from "@/components/ui/ScreenshotViewer";
import type { ProjectGallery } from "@/data/projectScreenshots";

type CaseStudyGalleryProps = {
  projectName: string;
  slug: string;
  gallery: ProjectGallery;
};

export default function CaseStudyGallery({
  projectName,
  slug,
  gallery,
}: CaseStudyGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const total = gallery.shots.length;
  const safeIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;
  const current = gallery.shots[safeIndex];

  const handlePrev = useCallback(() => {
    if (total > 1) setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleNext = useCallback(() => {
    if (total > 1) setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const controller = useScreenshotController({
    shot: current ?? gallery.shots[0],
    allowWheelZoom: false,
    onSwipePrev: handlePrev,
    onSwipeNext: handleNext,
  });

  const handleOpenFullscreen = useCallback(() => {
    controller.reset();
    setIsFullscreen(true);
  }, [controller]);

  if (!current) return null;

  return (
    <div ref={containerRef} className="cs-gallery">
      <div className="cs-gallery__frame">
        <div className="cs-gallery__chrome">
          <div aria-hidden="true" className="cs-gallery__chrome-id">
            <span className="cs-gallery__dot" />
            <span className="cs-gallery__dot" />
            <span className="cs-gallery__dot" />
            <span className="cs-gallery__url">
              {slug} · screen-{String(safeIndex + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>
          </div>

          <ScreenshotToolbar
            compact
            controller={controller}
            isFullscreen={false}
            onToggleFullscreen={handleOpenFullscreen}
          />
        </div>

        <div className="cs-gallery__stage">
          <ScreenshotStage
            alt={`${projectName} screenshot ${safeIndex + 1} of ${total}`}
            className="cs-gallery__sv-stage"
            controller={controller}
            shot={current}
          />

          {total > 1 && (
            <>
              <button
                aria-label="Previous screenshot"
                className="cs-gallery__nav cs-gallery__nav--prev"
                onClick={handlePrev}
                type="button"
              >
                <ChevronLeft aria-hidden="true" size={20} />
              </button>
              <button
                aria-label="Next screenshot"
                className="cs-gallery__nav cs-gallery__nav--next"
                onClick={handleNext}
                type="button"
              >
                <ChevronRight aria-hidden="true" size={20} />
              </button>
            </>
          )}
        </div>
      </div>

      {total > 1 && (
        <div
          aria-label={`${projectName} screenshots`}
          className="cs-gallery__thumbs"
          role="tablist"
        >
          {gallery.shots.map((shot, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={shot.src}
                aria-label={`View screenshot ${idx + 1} of ${total}`}
                aria-selected={isActive}
                className={`cs-gallery__thumb${isActive ? " cs-gallery__thumb--active" : ""}`}
                onClick={() => setActiveIndex(idx)}
                role="tab"
                type="button"
              >
                <img
                  alt=""
                  aria-hidden="true"
                  className="cs-gallery__thumb-img"
                  decoding="async"
                  height={shot.height}
                  loading="lazy"
                  src={shot.src}
                  width={shot.width}
                />
                <span aria-hidden="true" className="cs-gallery__thumb-num">
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <p className="cs-gallery__hint">
        Double-click or Ctrl+scroll to zoom · Drag or click Hand to move · Full for fullscreen view
      </p>

      <ScreenshotFullscreenOverlay
        activeIndex={safeIndex}
        gallery={gallery}
        onChangeIndex={setActiveIndex}
        onClose={() => setIsFullscreen(false)}
        open={isFullscreen}
        projectName={projectName}
        slug={slug}
      />
    </div>
  );
}
