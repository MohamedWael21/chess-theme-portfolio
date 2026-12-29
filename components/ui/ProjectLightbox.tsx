"use client";

import Link from "next/link";
import { ArrowUpRight, BookOpen, ChevronLeft, ChevronRight, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ChessPiece from "@/components/pieces/ChessPiece";
import CaseStudySections from "@/components/ui/CaseStudySections";
import { caseStudies } from "@/data/caseStudies";
import { content, type ProjectItem } from "@/data/content";
import { projectScreenshots } from "@/data/projectScreenshots";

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
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const labels = content.projects.lightbox;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (project) setActiveTab("case-study");
  }, [project]);

  const gallery = project ? projectScreenshots[project.slug] : null;
  const study = project ? caseStudies[project.slug] : null;
  const totalShots = gallery?.shots.length ?? 0;
  const safeIndex = totalShots > 0 ? ((activeIndex % totalShots) + totalShots) % totalShots : 0;
  const currentShot = gallery?.shots[safeIndex] ?? null;
  const safeIndexRef = useRef(safeIndex);
  const totalShotsRef = useRef(totalShots);
  safeIndexRef.current = safeIndex;
  totalShotsRef.current = totalShots;

  // Lock body scroll, manage focus, handle keyboard navigation (only on open/close)
  useEffect(() => {
    if (!project || !gallery) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      const count = totalShotsRef.current;
      const idx = safeIndexRef.current;
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowRight" && count > 1) {
        event.preventDefault();
        onChangeIndex((idx + 1) % count);
        return;
      }
      if (event.key === "ArrowLeft" && count > 1) {
        event.preventDefault();
        onChangeIndex((idx - 1 + count) % count);
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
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
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      returnFocusRef.current?.focus();
    };
  }, [gallery, onChangeIndex, onClose, project, returnFocusRef]);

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
          className="lightbox-backdrop"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
          transition={{ duration: reducedMotion ? 0.08 : 0.2 }}
        >
          <motion.div
            ref={dialogRef}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            aria-label={`${project.name} screenshot gallery`}
            aria-modal="true"
            className="lightbox"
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

            {/* ── 2-column body: media stage + editorial details rail ── */}
            <div className="lightbox__body">
              <div className="lightbox__media-col">
                <div
                  className="lightbox__stage"
                  onTouchEnd={(event) => {
                    if (touchStartXRef.current === null || totalShots < 2) return;
                    const deltaX = event.changedTouches[0].clientX - touchStartXRef.current;
                    touchStartXRef.current = null;
                    if (Math.abs(deltaX) < 42) return;
                    if (deltaX < 0) onChangeIndex((safeIndex + 1) % totalShots);
                    else onChangeIndex((safeIndex - 1 + totalShots) % totalShots);
                  }}
                  onTouchStart={(event) => {
                    touchStartXRef.current = event.touches[0].clientX;
                  }}
                >
                  <div className="lightbox__board-frame">
                    <div aria-hidden="true" className="lightbox__chrome">
                      <span className="lightbox__dot" />
                      <span className="lightbox__dot" />
                      <span className="lightbox__dot" />
                      <span className="lightbox__url">
                        {project.slug} · screen-{String(safeIndex + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="lightbox__viewport">
                      <AnimatePresence initial={false} mode="wait">
                        <motion.img
                          key={currentShot.src}
                          alt={`${project.name} screenshot ${safeIndex + 1} of ${totalShots}`}
                          animate={{ opacity: 1, scale: 1 }}
                          className="lightbox__image"
                          decoding="async"
                          exit={{ opacity: 0 }}
                          height={currentShot.height}
                          initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.99 }}
                          src={currentShot.src}
                          transition={{ duration: reducedMotion ? 0.08 : 0.18 }}
                          width={currentShot.width}
                        />
                      </AnimatePresence>
                    </div>
                  </div>

                  {totalShots > 1 && (
                    <>
                      <button
                        aria-label={labels.prevLabel}
                        className="lightbox__nav lightbox__nav--prev"
                        onClick={() => onChangeIndex((safeIndex - 1 + totalShots) % totalShots)}
                        type="button"
                      >
                        <ChevronLeft aria-hidden="true" size={22} />
                      </button>
                      <button
                        aria-label={labels.nextLabel}
                        className="lightbox__nav lightbox__nav--next"
                        onClick={() => onChangeIndex((safeIndex + 1) % totalShots)}
                        type="button"
                      >
                        <ChevronRight aria-hidden="true" size={22} />
                      </button>
                    </>
                  )}
                </div>

                {/* ── thumbnail rail (chess-tile selector) ── */}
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
                          <span className="lightbox__thumb-num">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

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
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
