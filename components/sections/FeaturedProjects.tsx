"use client";

import { ArrowUpRight } from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import ChessPiece, { type PieceName } from "@/components/pieces/ChessPiece";
import { content, featuredProjects } from "@/data/content";

type FeaturedProjectsProps = {
  availableImages: Record<string, string>;
};

const TRANSITION_SQUARES = Array.from({ length: 8 }, (_, index) => index);
const FALLBACK_SQUARES = Array.from({ length: 24 }, (_, index) => ({
  col: index % 6,
  row: Math.floor(index / 6),
}));

const STEP_ANCHORS = [0, 1, 2] as const;

function GithubIcon() {
  return (
    <svg
      aria-hidden="true"
      className="project-card__github-icon"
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

type ProjectMediaProps = {
  imageSrc?: string;
  name: string;
  moveNotation: string;
  fallbackPiece: PieceName;
  fallbackLabel: string;
};

function ProjectMedia({
  imageSrc,
  name,
  moveNotation,
  fallbackPiece,
  fallbackLabel,
}: ProjectMediaProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(imageSrc) && !imageFailed;
  const squareCoord = moveNotation.split(" ").pop() ?? moveNotation;

  return (
    <div className="project-card__media">
      {showImage ? (
        <img
          alt={`${name} screenshot`}
          className="project-card__image"
          decoding="async"
          loading="lazy"
          onError={() => setImageFailed(true)}
          src={imageSrc}
        />
      ) : (
        <div
          aria-label={`${fallbackLabel} ${name}`}
          className="project-card__fallback"
          role="img"
        >
          <div aria-hidden="true" className="project-card__board">
            {FALLBACK_SQUARES.map(({ col, row }) => (
              <span
                key={`${col}-${row}`}
                className={`project-card__square${(col + row) % 2 === 0 ? " project-card__square--light" : ""}`}
              />
            ))}
          </div>
          <div aria-hidden="true" className="project-card__fallback-vignette" />
          <span aria-hidden="true" className="project-card__fallback-coord">
            {squareCoord}
          </span>
          <div aria-hidden="true" className="project-card__fallback-piece">
            <ChessPiece className="project-card__fallback-piece-svg" name={fallbackPiece} />
          </div>
        </div>
      )}
    </div>
  );
}

type ProjectCardProps = {
  project: (typeof featuredProjects)[number];
  move: (typeof content.featuredProjects.moves)[number];
  index: number;
  total: number;
  imageSrc?: string;
  isPinned: boolean;
  isActive: boolean;
  reducedMotion: boolean;
  scrollYProgress: MotionValue<number>;
  onSelectStep: (index: number) => void;
};

function ProjectCard({
  project,
  move,
  index,
  total,
  imageSrc,
  isPinned,
  isActive,
  reducedMotion,
  scrollYProgress,
  onSelectStep,
}: ProjectCardProps) {
  const tiltX = useSpring(0, { stiffness: 180, damping: 24, mass: 0.4 });
  const tiltY = useSpring(0, { stiffness: 180, damping: 24, mass: 0.4 });

  // Card scroll choreography on desktop pinned stack:
  // Step 0 rests at progress 0.0 -> shrinks back over [0.06..0.48] and [0.54..0.94]
  // Step 1 slides up over [0.08..0.46] -> rests at 0.5 -> shrinks back over [0.56..0.94]
  // Step 2 slides up over [0.56..0.92] -> rests at 1.0
  const yCard0 = useTransform(scrollYProgress, [0, 0.06, 0.48, 0.56, 0.94, 1], [0, 0, -34, -34, -64, -64]);
  const scaleCard0 = useTransform(scrollYProgress, [0, 0.06, 0.48, 0.56, 0.94, 1], [1, 1, 0.94, 0.94, 0.885, 0.885]);
  const opacityCard0 = useTransform(scrollYProgress, [0, 0.06, 0.48, 0.56, 0.94, 1], [1, 1, 0.72, 0.72, 0.45, 0.45]);

  const yCard1 = useTransform(scrollYProgress, [0, 0.08, 0.46, 0.56, 0.94, 1], ["108%", "108%", "0%", "0%", "-34px", "-34px"]);
  const scaleCard1 = useTransform(scrollYProgress, [0, 0.08, 0.46, 0.56, 0.94, 1], [0.97, 0.97, 1, 1, 0.94, 0.94]);
  const opacityCard1 = useTransform(scrollYProgress, [0, 0.08, 0.24, 0.46, 0.56, 0.94, 1], [0, 0, 0.85, 1, 1, 0.74, 0.74]);

  const yCard2 = useTransform(scrollYProgress, [0, 0.56, 0.92, 1], ["108%", "108%", "0%", "0%"]);
  const scaleCard2 = useTransform(scrollYProgress, [0, 0.56, 0.92, 1], [0.97, 0.97, 1, 1]);
  const opacityCard2 = useTransform(scrollYProgress, [0, 0.56, 0.72, 0.92, 1], [0, 0, 0.85, 1, 1]);

  const stackStyle =
    index === 0
      ? { y: yCard0, scale: scaleCard0, opacity: opacityCard0, zIndex: 1 }
      : index === 1
        ? { y: yCard1, scale: scaleCard1, opacity: opacityCard1, zIndex: 2 }
        : { y: yCard2, scale: scaleCard2, opacity: opacityCard2, zIndex: 3 };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType !== "mouse" || !isPinned || !isActive) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    tiltX.set(-y * 5.5);
    tiltY.set(x * 7);
  };

  const resetTilt = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const formattedIndex = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

  return (
    <motion.div
      className={`project-card-slot${isActive ? " project-card-slot--active" : ""}`}
      initial={!isPinned && !reducedMotion ? { opacity: 0, y: 28 } : false}
      style={isPinned ? stackStyle : undefined}
      transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      viewport={!isPinned ? { once: true, amount: 0.18 } : undefined}
      whileInView={!isPinned && !reducedMotion ? { opacity: 1, y: 0 } : undefined}
    >
      <motion.article
        className="project-card"
        data-cursor="view"
        data-peeking={isPinned && !isActive ? "true" : undefined}
        onClick={() => {
          if (isPinned && !isActive) onSelectStep(index);
        }}
        onPointerLeave={resetTilt}
        onPointerMove={handlePointerMove}
        style={
          isPinned && !reducedMotion
            ? {
                rotateX: tiltX,
                rotateY: tiltY,
                transformPerspective: 1100,
              }
            : undefined
        }
      >
        <div className="project-card__top">
          <span className="project-card__move">
            <ChessPiece className="project-card__move-icon" name={move.piece} />
            <span>{move.notation}</span>
          </span>
          <span className="project-card__counter">{formattedIndex}</span>
        </div>

        <div className="project-card__body">
          <ProjectMedia
            fallbackLabel={content.featuredProjects.fallbackLabel}
            fallbackPiece={move.fallbackPiece}
            imageSrc={imageSrc}
            moveNotation={move.notation}
            name={project.name}
          />

          <div className="project-card__content">
            <h3 className="project-card__title">{project.name}</h3>
            <p className="project-card__description">{project.description}</p>

            <ul aria-label={`${project.name} tech stack`} className="project-card__stack">
              {project.stack.map((tech) => (
                <li key={tech} className="project-card__tag">
                  {tech}
                </li>
              ))}
            </ul>

            <div className="project-card__actions">
              <a
                aria-label={`${content.featuredProjects.githubLabel}: ${project.name} (opens in a new tab)`}
                className="project-card__link"
                data-cursor="view"
                href={project.repo}
                onFocus={() => {
                  if (isPinned && !isActive) onSelectStep(index);
                }}
                rel="noopener noreferrer"
                target="_blank"
              >
                <GithubIcon />
                <span>{content.featuredProjects.githubLabel}</span>
                <ArrowUpRight aria-hidden="true" className="project-card__link-arrow" size={16} />
              </a>
            </div>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}

export default function FeaturedProjects({ availableImages }: FeaturedProjectsProps) {
  const c = content.featuredProjects;
  const reducedMotion = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 901px)");
    const syncViewport = () => setIsDesktop(mediaQuery.matches);
    syncViewport();
    mediaQuery.addEventListener("change", syncViewport);
    return () => mediaQuery.removeEventListener("change", syncViewport);
  }, []);

  const isPinned = isDesktop && !reducedMotion;

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (!isPinned) return;
    const nextIndex = latest < 0.34 ? 0 : latest < 0.76 ? 1 : 2;
    setActiveIndex((current) => (current === nextIndex ? current : nextIndex));
  });

  const scrollToStep = useCallback(
    (stepIndex: number) => {
      if (!runwayRef.current) return;
      if (!isPinned) {
        setActiveIndex(stepIndex);
        return;
      }
      const runwayTop = runwayRef.current.getBoundingClientRect().top + window.scrollY;
      const scrollableDistance = Math.max(
        0,
        runwayRef.current.offsetHeight - window.innerHeight,
      );
      const targetProgress = stepIndex / Math.max(1, featuredProjects.length - 1);
      window.scrollTo({
        top: runwayTop + scrollableDistance * targetProgress,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [isPinned, reducedMotion],
  );

  const notationRow = c.notationDrift.join("   ·   ");

  return (
    <section
      ref={sectionRef}
      aria-label={c.sectionLabel}
      className="projects"
      data-surface="dark"
      id="projects"
    >
      {/* ── smooth transition strip from cream About section ── */}
      <div aria-hidden="true" className="projects__transition-strip">
        {TRANSITION_SQUARES.map((index) => (
          <motion.span
            key={index}
            className="projects__transition-square"
            initial={reducedMotion ? false : { opacity: 1, scaleY: 1 }}
            transition={{
              duration: 0.48,
              delay: index * 0.045,
              ease: [0.22, 1, 0.36, 1],
            }}
            viewport={{ once: true, amount: 0.25 }}
            whileInView={reducedMotion ? {} : { opacity: 0, scaleY: 0 }}
          />
        ))}
      </div>

      {/* ── faint drifting chess notation ── */}
      <div aria-hidden="true" className="projects__notation">
        <div className="projects__notation-track projects__notation-track--slow">
          <span>{notationRow}</span>
          <span>{notationRow}</span>
        </div>
        <div className="projects__notation-track projects__notation-track--reverse">
          <span>{notationRow}</span>
          <span>{notationRow}</span>
        </div>
        <div className="projects__notation-track projects__notation-track--slow">
          <span>{notationRow}</span>
          <span>{notationRow}</span>
        </div>
      </div>

      <div
        ref={runwayRef}
        className={`projects__runway${isPinned ? " projects__runway--pinned" : ""}`}
      >
        {/* scroll-step snap markers for desktop pinned mode */}
        {isPinned && (
          <div aria-hidden="true" className="projects__step-markers">
            {STEP_ANCHORS.map((step) => (
              <span
                key={step}
                className="projects__step-marker"
                style={{ top: `${step * 100}svh` }}
              />
            ))}
          </div>
        )}

        <div className={`projects__stage${isPinned ? " projects__stage--pinned" : ""}`}>
          <div className="projects__header">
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
                initial={reducedMotion ? false : { opacity: 0, y: 24 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                viewport={{ once: true, amount: 0.4 }}
                whileInView={{ opacity: 1, y: 0 }}
              >
                {c.heading}
              </motion.h2>
            </div>

            {isPinned && (
              <div aria-label={c.moveNavLabel} className="projects__moves" role="group">
                {c.moves.map((move, index) => (
                  <button
                    key={move.notation}
                    aria-pressed={activeIndex === index}
                    className={`projects__move-btn${activeIndex === index ? " projects__move-btn--active" : ""}`}
                    onClick={() => scrollToStep(index)}
                    type="button"
                  >
                    <ChessPiece className="projects__move-btn-icon" name={move.piece} />
                    <span>{move.notation}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className={`projects__deck${isPinned ? " projects__deck--pinned" : ""}`}>
            {featuredProjects.map((project, index) => {
              const move = c.moves[index];
              return (
                <ProjectCard
                  key={project.name}
                  imageSrc={availableImages[move.slug]}
                  index={index}
                  isActive={activeIndex === index}
                  isPinned={isPinned}
                  move={move}
                  onSelectStep={scrollToStep}
                  project={project}
                  reducedMotion={reducedMotion}
                  scrollYProgress={scrollYProgress}
                  total={featuredProjects.length}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
