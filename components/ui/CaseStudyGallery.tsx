"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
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
  const total = gallery.shots.length;
  const safeIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;
  const current = gallery.shots[safeIndex];

  if (!current) return null;

  return (
    <div className="cs-gallery">
      <div className="cs-gallery__frame">
        <div aria-hidden="true" className="cs-gallery__chrome">
          <span className="cs-gallery__dot" />
          <span className="cs-gallery__dot" />
          <span className="cs-gallery__dot" />
          <span className="cs-gallery__url">
            {slug} · screen-{String(safeIndex + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")}
          </span>
        </div>

        <div className="cs-gallery__stage">
          <img
            alt={`${projectName} screenshot ${safeIndex + 1} of ${total}`}
            className="cs-gallery__image"
            decoding="async"
            height={current.height}
            src={current.src}
            width={current.width}
          />

          {total > 1 && (
            <>
              <button
                aria-label="Previous screenshot"
                className="cs-gallery__nav cs-gallery__nav--prev"
                onClick={() => setActiveIndex((safeIndex - 1 + total) % total)}
                type="button"
              >
                <ChevronLeft aria-hidden="true" size={20} />
              </button>
              <button
                aria-label="Next screenshot"
                className="cs-gallery__nav cs-gallery__nav--next"
                onClick={() => setActiveIndex((safeIndex + 1) % total)}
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
    </div>
  );
}
