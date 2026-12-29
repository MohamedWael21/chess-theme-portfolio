"use client";

import Link from "next/link";
import { ArrowUpRight, BookOpen, Images } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useCallback, useMemo, useRef, useState } from "react";
import ChessPiece from "@/components/pieces/ChessPiece";
import ProjectLightbox from "@/components/ui/ProjectLightbox";
import { content, projects, type ProjectCategory, type ProjectItem } from "@/data/content";
import { projectScreenshots } from "@/data/projectScreenshots";

const TRANSITION_SQUARES = Array.from({ length: 8 }, (_, index) => index);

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

type BoardFrameProps = {
  project: ProjectItem;
  sizes: string;
  onOpen: (project: ProjectItem, trigger: HTMLButtonElement | null) => void;
  variant: "featured" | "grid";
};

function BoardFrame({ project, sizes, onOpen, variant }: BoardFrameProps) {
  const gallery = projectScreenshots[project.slug];
  const shotCount: number = gallery.shots.length;
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <div className={`board-frame board-frame--${variant}`}>
      {/* Decorative offset checkered board backing that shifts subtly on hover */}
      <div aria-hidden="true" className="board-frame__plate" />
      {shotCount > 1 && <div aria-hidden="true" className="board-frame__stack-edge" />}

      <button
        ref={triggerRef}
        aria-label={`${content.projects.openGalleryLabel} ${project.name} (${shotCount} screenshots)`}
        className="board-frame__trigger"
        data-cursor="view"
        onClick={() => onOpen(project, triggerRef.current)}
        type="button"
      >
        <div aria-hidden="true" className="board-frame__chrome">
          <div className="board-frame__dots">
            <span />
            <span />
            <span />
          </div>
          <span className="board-frame__slug">{project.name}</span>
          <span className="board-frame__count-pill">
            <Images size={12} />
            <span>{shotCount}</span>
          </span>
        </div>

        <div className="board-frame__media">
          <img
            alt={`${project.name} preview screenshot`}
            className="board-frame__img"
            decoding="async"
            height={gallery.height}
            loading="lazy"
            sizes={sizes}
            src={gallery.cover}
            srcSet={`${gallery.coverSm} 720w, ${gallery.cover} 1200w`}
            width={gallery.width}
          />
          <span aria-hidden="true" className="board-frame__shutter">
            <span className="board-frame__shutter-cta">
              <Images size={15} />
              <span>
                Inspect {shotCount} {shotCount === 1 ? "screen" : "screens"}
              </span>
            </span>
          </span>
        </div>
      </button>
    </div>
  );
}

type FeaturedRowProps = {
  project: ProjectItem;
  index: number;
  reducedMotion: boolean;
  onOpen: (project: ProjectItem, trigger: HTMLButtonElement | null) => void;
};

function FeaturedRow({ project, index, reducedMotion, onOpen }: FeaturedRowProps) {
  const gallery = projectScreenshots[project.slug];
  const isReversed = index % 2 === 1;
  const openBtnRef = useRef<HTMLButtonElement>(null);

  return (
    <motion.article
      className={`featured-row${isReversed ? " featured-row--reversed" : ""}`}
      initial={reducedMotion ? false : { opacity: 0, y: 28 }}
      transition={{ duration: 0.55, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      viewport={{ once: true, amount: 0.16 }}
      whileInView={reducedMotion ? {} : { opacity: 1, y: 0 }}
    >
      <div className="featured-row__media">
        <BoardFrame
          onOpen={onOpen}
          project={project}
          sizes="(max-width: 900px) 92vw, 56vw"
          variant="featured"
        />
      </div>

      <div className="featured-row__copy">
        <div className="featured-row__meta">
          <span className="project-badge">
            <ChessPiece className="project-badge__icon" name={project.piece} />
            <span>{project.categoryLabel}</span>
          </span>
          <span className="featured-row__num">{String(index + 1).padStart(2, "0")}</span>
        </div>

        <h3 className="featured-row__title">{project.name}</h3>
        {project.roleNote && <p className="featured-row__role">{project.roleNote}</p>}
        <p className="featured-row__lead">{project.summary}</p>
        <ul aria-label={`${project.name} key highlights`} className="featured-row__highlights">
          {project.highlights.map((item) => (
            <li key={item} className="featured-row__highlight">
              {item}
            </li>
          ))}
        </ul>

        <ul aria-label={`${project.name} tech stack`} className="project-tags">
          {project.stack.map((tech) => (
            <li key={tech} className="project-tag">
              {tech}
            </li>
          ))}
        </ul>

        <div className="project-actions">
          <Link
            className="project-btn project-btn--primary"
            data-cursor="view"
            href={`/projects/${project.slug}`}
          >
            <BookOpen aria-hidden="true" size={16} />
            <span>Case study</span>
          </Link>

          <button
            ref={openBtnRef}
            className="project-btn project-btn--secondary"
            onClick={() => onOpen(project, openBtnRef.current)}
            type="button"
          >
            <Images aria-hidden="true" size={16} />
            <span>
              {content.projects.viewScreensLabel} ({gallery.shots.length})
            </span>
          </button>

          <a
            aria-label={`${content.projects.githubLabel}: ${project.name} (opens in a new tab)`}
            className="project-btn project-btn--secondary"
            data-cursor="view"
            href={project.repo}
            rel="noopener noreferrer"
            target="_blank"
          >
            <GithubGlyph />
            <span>{content.projects.githubLabel}</span>
            <ArrowUpRight aria-hidden="true" size={15} />
          </a>
        </div>
      </div>
    </motion.article>
  );
}

type ProjectGridCardProps = {
  project: ProjectItem;
  index: number;
  reducedMotion: boolean;
  onOpen: (project: ProjectItem, trigger: HTMLButtonElement | null) => void;
};

function ProjectGridCard({ project, index, reducedMotion, onOpen }: ProjectGridCardProps) {
  const gallery = projectScreenshots[project.slug];
  const openBtnRef = useRef<HTMLButtonElement>(null);

  return (
    <motion.article
      className="build-card"
      initial={reducedMotion ? false : { opacity: 0, y: 22 }}
      transition={{ duration: 0.45, delay: Math.min(index, 5) * 0.05, ease: [0.22, 1, 0.36, 1] }}
      viewport={{ once: true, amount: 0.12 }}
      whileInView={reducedMotion ? {} : { opacity: 1, y: 0 }}
    >
      <BoardFrame
        onOpen={onOpen}
        project={project}
        sizes="(max-width: 680px) 92vw, (max-width: 1080px) 46vw, 30vw"
        variant="grid"
      />

      <div className="build-card__body">
        <div className="build-card__meta">
          <span className="project-badge project-badge--compact">
            <ChessPiece className="project-badge__icon" name={project.piece} />
            <span>{project.categoryLabel}</span>
          </span>
        </div>

        <h3 className="build-card__title">{project.name}</h3>
        <p className="build-card__desc">{project.summary}</p>
        <Link
          aria-label={`Read case study for ${project.name}`}
          className="build-card__more"
          data-cursor="view"
          href={`/projects/${project.slug}`}
        >
          <BookOpen aria-hidden="true" size={13} />
          <span>Read case study</span>
          <ArrowUpRight aria-hidden="true" size={13} />
        </Link>

        <ul aria-label={`${project.name} tech stack`} className="project-tags project-tags--compact">
          {project.stack.map((tech) => (
            <li key={tech} className="project-tag project-tag--compact">
              {tech}
            </li>
          ))}
        </ul>

        <div className="build-card__footer">
          <button
            ref={openBtnRef}
            className="build-card__action build-card__action--gallery"
            onClick={() => onOpen(project, openBtnRef.current)}
            type="button"
          >
            <Images aria-hidden="true" size={14} />
            <span>{gallery.shots.length} screens</span>
          </button>

          <a
            aria-label={`${content.projects.githubLabel}: ${project.name} (opens in a new tab)`}
            className="build-card__action"
            data-cursor="view"
            href={project.repo}
            rel="noopener noreferrer"
            target="_blank"
          >
            <GithubGlyph />
            <span>Code</span>
            <ArrowUpRight aria-hidden="true" size={14} />
          </a>
        </div>
      </div>
    </motion.article>
  );
}

export default function Projects() {
  const c = content.projects;
  const reducedMotion = useReducedMotion() ?? false;
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>("all");
  const [lightboxProject, setLightboxProject] = useState<ProjectItem | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const filterCounts = useMemo(() => {
    const counts: Record<ProjectCategory, number> = {
      all: projects.length,
      "ai-saas": 0,
      "full-stack": 0,
      social: 0,
      apps: 0,
    };
    for (const project of projects) {
      counts[project.category] += 1;
    }
    return counts;
  }, []);

  const featuredList = useMemo(() => projects.filter((p) => p.featured), []);
  const moreList = useMemo(() => projects.filter((p) => !p.featured), []);
  const filteredList = useMemo(
    () => (activeFilter === "all" ? projects : projects.filter((p) => p.category === activeFilter)),
    [activeFilter],
  );

  const openLightbox = useCallback((project: ProjectItem, trigger: HTMLButtonElement | null) => {
    returnFocusRef.current = trigger;
    setLightboxProject(project);
    setLightboxIndex(0);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxProject(null);
    setLightboxIndex(0);
  }, []);

  return (
    <section
      aria-label={c.sectionLabel}
      className="projects"
      data-surface="dark"
      id="projects"
    >
      {/* Crisp subtle chessboard rank separator from Hero */}
      <div aria-hidden="true" className="projects__rank-strip">
        {TRANSITION_SQUARES.map((index) => (
          <span
            key={index}
            className={`projects__rank-square${index % 2 === 0 ? " projects__rank-square--green" : ""}`}
          />
        ))}
      </div>

      {/* Subtle architectural grid aura */}
      <div aria-hidden="true" className="projects__bg-glow" />

      <div className="projects__inner">
        <header className="projects__header">
          <div className="projects__header-copy">
            <motion.p
              className="projects__eyebrow"
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              transition={{ duration: 0.35 }}
              viewport={{ once: true, amount: 0.4 }}
              whileInView={{ opacity: 1, y: 0 }}
            >
              {c.eyebrow}
            </motion.p>
            <motion.h2
              className="projects__heading"
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              viewport={{ once: true, amount: 0.4 }}
              whileInView={{ opacity: 1, y: 0 }}
            >
              {c.heading}
            </motion.h2>
            <motion.p
              className="projects__subtitle"
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              transition={{ duration: 0.45, delay: 0.06 }}
              viewport={{ once: true, amount: 0.4 }}
              whileInView={{ opacity: 1, y: 0 }}
            >
              {c.subtitle}
            </motion.p>
          </div>

          <div aria-label={c.filtersLabel} className="projects__filters" role="group">
            {c.filters.map((filter) => {
              const isActive = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  aria-pressed={isActive}
                  className={`projects__filter-btn${isActive ? " projects__filter-btn--active" : ""}`}
                  onClick={() => setActiveFilter(filter.id)}
                  type="button"
                >
                  <span>{filter.label}</span>
                  <span className="projects__filter-count">{filterCounts[filter.id]}</span>
                </button>
              );
            })}
          </div>
        </header>

        {activeFilter === "all" ? (
          <>
            <div className="projects__featured-list">
              {featuredList.map((project, index) => (
                <FeaturedRow
                  key={project.slug}
                  index={index}
                  onOpen={openLightbox}
                  project={project}
                  reducedMotion={reducedMotion}
                />
              ))}
            </div>

            <div className="projects__more-divider">
              <h3 className="projects__subhead">{c.moreHeading}</h3>
              <span aria-hidden="true" className="projects__divider-line" />
              <span className="projects__divider-count">{moreList.length} projects</span>
            </div>

            <div className="projects__grid">
              {moreList.map((project, index) => (
                <ProjectGridCard
                  key={project.slug}
                  index={index}
                  onOpen={openLightbox}
                  project={project}
                  reducedMotion={reducedMotion}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="projects__grid projects__grid--filtered">
            {filteredList.map((project, index) => (
              <ProjectGridCard
                key={project.slug}
                index={index}
                onOpen={openLightbox}
                project={project}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
        )}
      </div>

      <ProjectLightbox
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={closeLightbox}
        project={lightboxProject}
        returnFocusRef={returnFocusRef}
      />
    </section>
  );
}
