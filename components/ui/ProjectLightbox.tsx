"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ChessPiece from "@/components/pieces/ChessPiece";
import CaseStudySections from "@/components/ui/CaseStudySections";
import {
  ScreenshotStage,
  ScreenshotToolbar,
  useScreenshotController,
  useScreenshotKeyboard,
} from "@/components/ui/ScreenshotViewer";
import { caseStudies } from "@/data/caseStudies";
import { content, type ProjectItem } from "@/data/content";
import { projectScreenshots, type ProjectShot } from "@/data/projectScreenshots";

const FALLBACK_SHOT: ProjectShot = { src: "", width: 1200, height: 600 };

type ProjectLightboxProps = {
  project: ProjectItem | null;
  activeIndex: number;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
  returnFocusRef: React.RefObject<HTMLElement | null>;
};

function GithubGlyph() {
  return (
    <svg
      aria-hidden="true"
      fill="currentColor"
      focusable="false"
      height="16"
      viewBox="0 0 24 24"
      width="16"
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export default function ProjectLightbox({
  project,
  activeIndex,
  onChangeIndex,
  onClose,
  returnFocusRef,
}: ProjectLightboxProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<"case-study" | "highlights">("case-study");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const labels = content.projects.lightbox;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (project) {
      setActiveTab("case-study");
      setIsFullscreen(false);
    } else {
      setIsFullscreen(false);
    }
  }, [project]);

  const gallery = project ? projectScreenshots[project.slug] : null;
  const study = project ? caseStudies[project.slug] : null;
  const totalShots = gallery?.shots.length ?? 0;
  const safeIndex = totalShots > 0 ? ((activeIndex % totalShots) + totalShots) % totalShots : 0;
  const currentShot = gallery?.shots[safeIndex] ?? null;

  const handlePrev = useCallback(() => {
    if (totalShots > 1) onChangeIndex((safeIndex - 1 + totalShots) % totalShots);
  }, [onChangeIndex, safeIndex, totalShots]);

  const handleNext = useCallback(() => {
    if (totalShots > 1) onChangeIndex((safeIndex + 1) % totalShots);
  }, [onChangeIndex, safeIndex, totalShots]);

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => !prev);
  }, []);

  const handleEscape = useCallback(() => {
    if (isFullscreen) {
      setIsFullscreen(false);
    } else {
      onClose();
    }
  }, [isFullscreen, onClose]);

  const viewerController = useScreenshotController({
    shot: currentShot ?? FALLBACK_SHOT,
    allowWheelZoom: true,
    onSwipePrev: handlePrev,
    onSwipeNext: handleNext,
  });

  // Reset zoom/pan when modal closes or switches project
  const resetViewer = viewerController.reset;
  useEffect(() => {
    if (!project) resetViewer();
  }, [project, resetViewer]);

  // Shared keyboard shortcuts (zoom, pan, hand tool, fullscreen, browse, Esc)
  useScreenshotKeyboard({
    enabled: Boolean(project && gallery && currentShot),
    controller: viewerController,
    totalShots,
    safeIndex,
    onChangeIndex,
    onToggleFullscreen: toggleFullscreen,
    onEscape: handleEscape,
  });

  // Lock body scroll, manage focus trap, return focus on close (only on open/close)
  useEffect(() => {
    if (!project || !gallery) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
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
      window.cancelAnimationFrame(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleTab);
      returnFocusRef.current?.focus();
    };
  }, [gallery, project, returnFocusRef]);

  // Preload adjacent screenshots for crisp instant switching
  useEffect(() => {
    if (!gallery || totalShots < 2) return;
    const nextIdx = (safeIndex + 1) % totalShots;
    const prevIdx = (safeIndex - 1 + totalShots) % totalShots;
    const preload = [gallery.shots[nextIdx]?.src, gallery.shots[prevIdx]?.src];
    preload.forEach((src) => {
      if (!src) return;
      const img = new Image();
      img.src = src;
    });
  }, [gallery, safeIndex, totalShots]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {project && gallery && currentShot && (
        <motion.div
          animate={{ opacity: 1 }}
          className={`lightbox-backdrop${isFullscreen ? " lightbox-backdrop--fullscreen" : ""}`}
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          onClick={(event) => {
            if (event.target === event.currentTarget && !isFullscreen) onClose();
          }}
          transition={{ duration: reducedMotion ? 0.08 : 0.2 }}
        >
          <motion.div
            ref={dialogRef}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            aria-label={`${project.name} screenshot gallery`}
            aria-modal="true"
            className={`lightbox${isFullscreen ? " lightbox--fullscreen" : ""}`}
            exit={{ opacity: 0, y: reducedMotion ? 0 : 12, scale: reducedMotion ? 1 : 0.98 }}
            initial={{ opacity: 0, y: reducedMotion ? 0 : 18, scale: reducedMotion ? 1 : 0.97 }}
            role="dialog"
            transition={{ duration: reducedMotion ? 0.08 : 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* ── header ── */}
            <div className="lightbox__header">
              <div className="lightbox__identity">
                <span aria-hidden="true" className="lightbox__piece">
                  <ChessPiece className="lightbox__piece-svg" name={project.piece} />
                </span>
                <div>
                  <p className="lightbox__meta">
                    {project.categoryLabel} · {labels.counterLabel} {safeIndex + 1} / {totalShots}
                  </p>
                  <h3 className="lightbox__title">{project.name}</h3>
                </div>
              </div>

              <div className="lightbox__header-actions">
                <button
                  ref={closeButtonRef}
                  aria-label={labels.closeLabel}
                  className="lightbox__close"
                  onClick={onClose}
                  type="button"
                >
                  <X aria-hidden="true" size={20} />
                </button>
              </div>
            </div>

            {/* ── 2-column body (expands to full single column in fullscreen) ── */}
            <div className={`lightbox__body${isFullscreen ? " lightbox__body--fullscreen" : ""}`}>
              <div className="lightbox__media-col">
                <div className="lightbox__controls-bar">
                  <div aria-hidden="true" className="lightbox__chrome-id">
                    <span className="lightbox__dot" />
                    <span className="lightbox__dot" />
                    <span className="lightbox__dot" />
                    <span className="lightbox__url">
                      {project.slug} · screen-{String(safeIndex + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <ScreenshotToolbar
                    compact
                    controller={viewerController}
                    isFullscreen={isFullscreen}
                    labels={{
                      zoomIn: labels.zoomInLabel,
                      zoomOut: labels.zoomOutLabel,
                      reset: labels.resetZoomLabel,
                      hand: labels.handToolLabel,
                      fullscreen: labels.fullscreenLabel,
                      exitFullscreen: labels.exitFullscreenLabel,
                    }}
                    onToggleFullscreen={toggleFullscreen}
                  />
                </div>

                <div className="lightbox__stage">
                  <ScreenshotStage
                    alwaysCaptureTouch
                    alt={`${project.name} screenshot ${safeIndex + 1} of ${totalShots}`}
                    className="lightbox__sv-stage"
                    controller={viewerController}
                    shot={currentShot}
                  />

                  {totalShots > 1 && (
                    <>
                      <button
                        aria-label={labels.prevLabel}
                        className="lightbox__nav lightbox__nav--prev"
                        onClick={handlePrev}
                        type="button"
                      >
                        <ChevronLeft aria-hidden="true" size={22} />
                      </button>
                      <button
                        aria-label={labels.nextLabel}
                        className="lightbox__nav lightbox__nav--next"
                        onClick={handleNext}
                        type="button"
                      >
                        <ChevronRight aria-hidden="true" size={22} />
                      </button>
                    </>
                  )}
                </div>

                {/* ── visual thumbnail rail ── */}
                {totalShots > 1 && (
                  <div
                    aria-label={`${project.name} screenshot selector`}
                    className="lightbox__thumbs"
                    role="tablist"
                  >
                    {gallery.shots.map((shot, idx) => {
                      const isActive = idx === safeIndex;
                      return (
                        <button
                          key={shot.src}
                          aria-label={`View screenshot ${idx + 1} of ${totalShots}`}
                          aria-selected={isActive}
                          className={`lightbox__thumb${isActive ? " lightbox__thumb--active" : ""}`}
                          onClick={() => onChangeIndex(idx)}
                          role="tab"
                          type="button"
                        >
                          <img
                            alt=""
                            aria-hidden="true"
                            className="lightbox__thumb-img"
                            decoding="async"
                            height={shot.height}
                            loading="lazy"
                            src={shot.src}
                            width={shot.width}
                          />
                          <span aria-hidden="true" className="lightbox__thumb-num">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {!isFullscreen && (
                <aside aria-label={`${project.name} details`} className="lightbox__sidebar">
                  <div
                    aria-label="Project details view"
                    className="lightbox__tabs"
                    role="tablist"
                  >
                    <button
                      aria-controls="lightbox-panel-case-study"
                      aria-selected={activeTab === "case-study"}
                      className={`lightbox__tab${activeTab === "case-study" ? " lightbox__tab--active" : ""}`}
                      id="lightbox-tab-case-study"
                      onClick={() => setActiveTab("case-study")}
                      role="tab"
                      type="button"
                    >
                      {labels.caseStudyTab}
                    </button>
                    <button
                      aria-controls="lightbox-panel-highlights"
                      aria-selected={activeTab === "highlights"}
                      className={`lightbox__tab${activeTab === "highlights" ? " lightbox__tab--active" : ""}`}
                      id="lightbox-tab-highlights"
                      onClick={() => setActiveTab("highlights")}
                      role="tab"
                      type="button"
                    >
                      {labels.overviewTab}
                    </button>
                  </div>

                  <div className="lightbox__sidebar-scroll">
                    {activeTab === "case-study" && study ? (
                      <div
                        aria-labelledby="lightbox-tab-case-study"
                        id="lightbox-panel-case-study"
                        role="tabpanel"
                      >
                        <CaseStudySections study={study} variant="compact" />
                      </div>
                    ) : (
                      <div
                        aria-labelledby="lightbox-tab-highlights"
                        className="lightbox__overview-panel"
                        id="lightbox-panel-highlights"
                        role="tabpanel"
                      >
                        <div className="lightbox__section">
                          <p className="lightbox__section-label">{labels.overviewHeading}</p>
                          <p className="lightbox__lead">{project.summary}</p>
                        </div>

                        <div className="lightbox__section">
                          <p className="lightbox__section-label">{labels.highlightsHeading}</p>
                          <ul className="lightbox__highlights">
                            {project.highlights.map((item) => (
                              <li key={item} className="lightbox__highlight">
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="lightbox__section">
                          <p className="lightbox__section-label">{labels.stackHeading}</p>
                          <ul
                            aria-label={`${project.name} ${labels.stackHeading}`}
                            className="lightbox__stack"
                          >
                            {project.stack.map((tech) => (
                              <li key={tech} className="lightbox__tag">
                                {tech}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="lightbox__sidebar-footer">
                    <div className="lightbox__footer-btn-row">
                      <Link
                        className="lightbox__case-link"
                        href={`/projects/${project.slug}`}
                        onClick={onClose}
                      >
                        <BookOpen aria-hidden="true" size={15} />
                        <span>{labels.fullPageLabel}</span>
                        <ArrowUpRight aria-hidden="true" size={14} />
                      </Link>

                      <a
                        aria-label={`${labels.repoLabel}: ${project.name} (opens in a new tab)`}
                        className="lightbox__repo"
                        href={project.repo}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        <GithubGlyph />
                        <span>GitHub</span>
                        <ArrowUpRight aria-hidden="true" size={15} />
                      </a>
                    </div>
                    <p className="lightbox__hint">{labels.keyboardHint}</p>
                  </div>
                </aside>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
