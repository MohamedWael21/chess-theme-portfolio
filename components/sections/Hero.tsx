"use client";

import { ArrowUpRight, Mail } from "lucide-react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import FontAwesomeKnight from "@/components/pieces/FontAwesomeKnight";
import MagneticLink from "@/components/ui/MagneticLink";
import { content, profile } from "@/data/content";

type BoardSquare = {
  file: number;
  rank: number;
};

type TrackedAnimation = {
  stop: () => void;
  finished: Promise<void>;
};

const boardSquares = Array.from({ length: 64 }, (_, index) => ({
  file: index % 8,
  rank: Math.floor(index / 8),
}));
const startingSquare: BoardSquare = { file: 5, rank: 0 };
const openingHops: BoardSquare[] = [
  { file: 4, rank: 2 },
  { file: 5, rank: 4 },
];
const finalReducedMotionSquare = openingHops[openingHops.length - 1];

function squareKey(square: BoardSquare) {
  return `${square.file}:${square.rank}`;
}

function getKnightMoves(square: BoardSquare, minimumFile: number, maximumFile: number) {
  const offsets = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ];

  return offsets
    .map(([fileOffset, rankOffset]) => ({
      file: square.file + fileOffset,
      rank: square.rank + rankOffset,
    }))
    .filter(
      (target) =>
        target.file >= minimumFile &&
        target.file <= maximumFile &&
        target.rank >= 0 &&
        target.rank < 8,
    );
}

function GithubIcon() {
  return (
    <svg aria-hidden="true" fill="currentColor" focusable="false" height="16" viewBox="0 0 24 24" width="16">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg aria-hidden="true" fill="currentColor" focusable="false" height="16" viewBox="0 0 24 24" width="16">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const boardStackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion() ?? false;
  const initialSquare = reducedMotion ? finalReducedMotionSquare : startingSquare;
  const [isVisible, setIsVisible] = useState(false);
  const [isCompactBoard, setIsCompactBoard] = useState(false);
  const [hoveringKnight, setHoveringKnight] = useState(false);
  const [movesHoverActive, setMovesHoverActive] = useState(false);
  const [focusWithinBoard, setFocusWithinBoard] = useState(false);
  const [movesPinned, setMovesPinned] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [currentSquare, setCurrentSquare] = useState<BoardSquare>(initialSquare);
  const [landedSquare, setLandedSquare] = useState<string | null>(null);
  const currentSquareRef = useRef<BoardSquare>(initialSquare);
  const landingTimerRef = useRef<number | null>(null);
  const introStartedRef = useRef(false);
  const introDoneRef = useRef(reducedMotion);
  const prevTargetLiftRef = useRef(0);
  const animationStopsRef = useRef<Array<() => void>>([]);
  const interactionActive =
    movesHoverActive || focusWithinBoard || movesPinned;
  const minFile = isCompactBoard ? 1 : 4;
  const maxFile = isCompactBoard ? 6 : 7;

  const file = useMotionValue(initialSquare.file);
  const rank = useMotionValue(initialSquare.rank);
  const lift = useMotionValue(reducedMotion ? 0 : 1);
  const squash = useMotionValue(1);
  const fileX = useTransform(file, (value) => `${value * 100}%`);
  const rankY = useTransform(rank, (value) => `${value * 100}%`);
  const knightLiftY = useTransform(lift, [0, 1], ["0%", "-125%"]);
  const knightLiftZ = useTransform(lift, [0, 1], [18, 48]);
  const shadowScale = useTransform(lift, [0, 1], [1, 0.52]);
  const shadowOpacity = useTransform(lift, [0, 1], [0.42, 0.12]);
  const bodyScaleX = useTransform(squash, [0.78, 1], [1.08, 1]);
  const bodyScaleY = useTransform(squash, [0.78, 1], [0.84, 1]);
  const tiltX = useSpring(0, { stiffness: 150, damping: 22 });
  const tiltY = useSpring(0, { stiffness: 150, damping: 22 });
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const boardRotateX = useTransform(scrollYProgress, [0, 0.8], [58, 4]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0.45]);

  const possibleMoves = useMemo(
    () => getKnightMoves(currentSquare, minFile, maxFile),
    [currentSquare, maxFile, minFile],
  );
  const legalMoveKeys = useMemo(
    () => new Set(possibleMoves.map(squareKey)),
    [possibleMoves],
  );

  const markLanding = useCallback((square: BoardSquare) => {
    setLandedSquare(squareKey(square));
    if (landingTimerRef.current !== null) window.clearTimeout(landingTimerRef.current);
    landingTimerRef.current = window.setTimeout(() => setLandedSquare(null), 520);
  }, []);

  const trackAnimations = useCallback((controls: TrackedAnimation[]) => {
    animationStopsRef.current = controls.map((control) => () => control.stop());
    return Promise.all(controls.map((control) => control.finished));
  }, []);

  const travelTo = useCallback(
    async (target: BoardSquare) => {
      const duration = 0.48;
      const flight = animate(lift, [0, 1, 0], {
        duration,
        ease: "easeInOut",
        times: [0, 0.45, 1],
      });
      const fileMove = animate(file, target.file, {
        duration,
        ease: [0.22, 1, 0.36, 1],
      });
      const rankMove = animate(rank, target.rank, {
        duration,
        ease: [0.22, 1, 0.36, 1],
      });
      await trackAnimations([flight, fileMove, rankMove]);
      currentSquareRef.current = target;
      setCurrentSquare(target);
      markLanding(target);
      const landing = animate(squash, [1, 0.78, 1], {
        duration: 0.2,
        ease: "easeOut",
      });
      await trackAnimations([landing]);
    },
    [file, lift, markLanding, rank, squash, trackAnimations],
  );

  useEffect(() => {
    const hero = sectionRef.current;
    if (!hero) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.12 },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const narrowScreen = window.matchMedia("(max-width: 680px)");
    const update = () => setIsCompactBoard(narrowScreen.matches);
    update();
    narrowScreen.addEventListener("change", update);
    return () => narrowScreen.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const clampedFile = Math.max(minFile, Math.min(maxFile, currentSquareRef.current.file));
    if (clampedFile === currentSquareRef.current.file) return;
    const adjusted = { ...currentSquareRef.current, file: clampedFile };
    currentSquareRef.current = adjusted;
    setCurrentSquare(adjusted);
    file.set(adjusted.file);
    rank.set(adjusted.rank);
    markLanding(adjusted);
  }, [file, markLanding, maxFile, minFile, rank]);

  useEffect(() => {
    if (!reducedMotion) return;
    animationStopsRef.current.forEach((stop) => stop());
    animationStopsRef.current = [];
    currentSquareRef.current = finalReducedMotionSquare;
    setCurrentSquare(finalReducedMotionSquare);
    file.set(finalReducedMotionSquare.file);
    rank.set(finalReducedMotionSquare.rank);
    lift.set(0);
    squash.set(1);
    introDoneRef.current = true;
    prevTargetLiftRef.current = 0;
    setIsJumping(false);
    markLanding(finalReducedMotionSquare);
  }, [file, lift, markLanding, rank, reducedMotion, squash]);

  useEffect(() => {
    if (reducedMotion || introStartedRef.current) return;
    introStartedRef.current = true;
    let cancelled = false;

    const runIntro = async () => {
      setIsJumping(true);
      try {
        const drop = animate(lift, 0, {
          duration: 0.44,
          ease: [0.22, 1, 0.36, 1],
        });
        await trackAnimations([drop]);
        if (cancelled) return;
        markLanding(startingSquare);
        const landing = animate(squash, [1, 0.78, 1], {
          duration: 0.18,
          ease: "easeOut",
        });
        await trackAnimations([landing]);

        for (const target of openingHops) {
          if (cancelled) return;
          await travelTo(target);
        }
      } finally {
        if (!cancelled) {
          introDoneRef.current = true;
          prevTargetLiftRef.current = 0;
          setIsJumping(false);
        }
      }
    };

    void runIntro();
    return () => {
      cancelled = true;
      animationStopsRef.current.forEach((stop) => stop());
      animationStopsRef.current = [];
      introStartedRef.current = false;
    };
  }, [lift, markLanding, reducedMotion, squash, trackAnimations, travelTo]);

  useEffect(() => {
    if (!isVisible || reducedMotion || interactionActive || isJumping) return;
    const idleTimer = window.setInterval(() => {
      const moves = getKnightMoves(currentSquareRef.current, minFile, maxFile);
      if (moves.length === 0) return;
      const next =
        moves.find((move) => squareKey(move) !== squareKey(finalReducedMotionSquare)) ?? moves[0];
      setIsJumping(true);
      void travelTo(next).finally(() => setIsJumping(false));
    }, 4200);

    return () => window.clearInterval(idleTimer);
  }, [interactionActive, isJumping, isVisible, maxFile, minFile, reducedMotion, travelTo]);

  const wantsLift = hoveringKnight || movesPinned;

  useEffect(() => {
    if (!introDoneRef.current || reducedMotion || isJumping) return;
    const targetLift = wantsLift ? 0.16 : 0;
    if (targetLift === prevTargetLiftRef.current) return;
    prevTargetLiftRef.current = targetLift;
    const control = animate(lift, targetLift, {
      duration: targetLift > 0 ? 0.18 : 0.22,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => control.stop();
  }, [isJumping, lift, reducedMotion, wantsLift]);

  useEffect(() => {
    if (!movesPinned && !focusWithinBoard) return;

    const handlePointerDownOutside = (event: PointerEvent) => {
      if (
        boardStackRef.current &&
        event.target instanceof Node &&
        !boardStackRef.current.contains(event.target)
      ) {
        setMovesPinned(false);
        setMovesHoverActive(false);
        setFocusWithinBoard(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMovesPinned(false);
        setMovesHoverActive(false);
        setFocusWithinBoard(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDownOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDownOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [focusWithinBoard, movesPinned]);

  useEffect(
    () => () => {
      animationStopsRef.current.forEach((stop) => stop());
      if (landingTimerRef.current !== null) window.clearTimeout(landingTimerRef.current);
    },
    [],
  );

  const toggleKnightMoves = () => {
    setMovesPinned((open) => {
      const next = !open;
      if (!next) setMovesHoverActive(false);
      return next;
    });
  };

  const moveKnight = (target: BoardSquare) => {
    if (!interactionActive || isJumping || !legalMoveKeys.has(squareKey(target))) return;
    prevTargetLiftRef.current = 0;
    setIsJumping(true);
    setMovesPinned(false);
    setMovesHoverActive(false);
    void travelTo(target).finally(() => {
      setIsJumping(false);
    });
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-label={content.hero.boardLabel}
      className="hero"
      onPointerMove={(event) => {
        if (reducedMotion || event.pointerType !== "mouse") return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        tiltX.set(Math.max(-8, Math.min(8, -y * 12)));
        tiltY.set(Math.max(-10, Math.min(10, x * 16)));
      }}
      onPointerLeave={() => {
        tiltX.set(0);
        tiltY.set(0);
      }}
    >
      <div className="hero__inner">
        <motion.div
          className="hero__copy"
          style={{ opacity: reducedMotion || isCompactBoard ? 1 : copyOpacity }}
        >
          <p className="hero__eyebrow">{content.hero.eyebrow}</p>

          {/* Paint H1 immediately at opacity: 1 for crisp, fast LCP */}
          <h1 className="hero__title" aria-label={content.hero.title}>
            {content.hero.titleLines.map((line, index) => (
              <motion.span
                key={line}
                aria-hidden="true"
                className="hero__title-line"
                initial={reducedMotion ? false : { y: 16 }}
                animate={{ y: 0 }}
                transition={{
                  duration: 0.42,
                  delay: reducedMotion ? 0 : index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {line}
              </motion.span>
            ))}
          </h1>

          <motion.p
            className="hero__role"
            initial={reducedMotion ? false : { opacity: 0.01, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.08 }}
          >
            {content.hero.role}
          </motion.p>

          <motion.div
            className="hero__actions"
            initial={reducedMotion ? false : { opacity: 0.01, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.14 }}
          >
            <MagneticLink
              dataCursor="view"
              href={content.hero.projectsHref}
              variant="primary"
            >
              {content.hero.projectsLabel}
              <ArrowUpRight aria-hidden="true" className="action-link__arrow" size={16} />
            </MagneticLink>
            <MagneticLink
              download
              href={content.hero.cvHref}
              variant="secondary"
            >
              {content.hero.cvLabel}
            </MagneticLink>
          </motion.div>

          <motion.nav
            aria-label={content.hero.socialsLabel}
            className="hero__socials"
            initial={reducedMotion ? false : { opacity: 0.01, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.2 }}
          >
            <a
              aria-label={`${content.hero.githubLabel} (opens in a new tab)`}
              className="hero__social-link"
              href={profile.github}
              rel="noopener noreferrer"
              target="_blank"
            >
              <GithubIcon />
              <span>{content.hero.githubLabel}</span>
              <ArrowUpRight aria-hidden="true" className="hero__social-arrow" size={14} />
            </a>
            <a
              aria-label={`${content.hero.linkedinLabel} (opens in a new tab)`}
              className="hero__social-link"
              href={profile.linkedin}
              rel="noopener noreferrer"
              target="_blank"
            >
              <LinkedinIcon />
              <span>{content.hero.linkedinLabel}</span>
              <ArrowUpRight aria-hidden="true" className="hero__social-arrow" size={14} />
            </a>
            <a
              aria-label={`${content.hero.emailLabel}: ${profile.email}`}
              className="hero__social-link"
              href={`mailto:${profile.email}`}
            >
              <Mail aria-hidden="true" size={16} />
              <span>{content.hero.emailLabel}</span>
            </a>
          </motion.nav>
        </motion.div>

        <div className="hero__visual">
          <motion.div
            className="hero__board-wrap"
            initial={reducedMotion ? false : { opacity: 0.85, rotateZ: isCompactBoard ? -18 : -35, scale: 0.94 }}
            animate={{ opacity: 1, rotateZ: isCompactBoard ? -18 : -35, scale: 1 }}
            style={{ rotateX: reducedMotion || isCompactBoard ? 18 : boardRotateX }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              ref={boardStackRef}
              className="hero__board-stack"
              data-cursor="knight"
              onBlurCapture={(event) => {
                if (
                  !(event.relatedTarget instanceof Node) ||
                  !event.currentTarget.contains(event.relatedTarget)
                ) {
                  setFocusWithinBoard(false);
                }
              }}
              onFocusCapture={(event) => {
                if (event.target instanceof Element && event.target.matches(":focus-visible")) {
                  setFocusWithinBoard(true);
                }
              }}
              onPointerLeave={() => {
                setHoveringKnight(false);
                setMovesHoverActive(false);
              }}
            >
              <div className="hero__board" role="group" aria-label={content.hero.interactiveBoardLabel}>
                {boardSquares.map((square) => {
                  const key = squareKey(square);
                  const isCurrent = key === squareKey(currentSquare);
                  const isLegalMove = legalMoveKeys.has(key);
                  const canMove = interactionActive && isLegalMove;

                  return (
                    <button
                      key={key}
                      aria-hidden={isCurrent ? "true" : undefined}
                      aria-label={
                        isCurrent
                          ? undefined
                          : `${content.hero.moveSquareLabel} ${content.hero.squareFiles[square.file]}${content.hero.squareRanks[square.rank]}`
                      }
                      className={[
                        "hero__board-square",
                        isCurrent ? "hero__board-square--current" : "",
                        landedSquare === key ? "hero__board-square--landed" : "",
                        canMove ? "hero__board-square--legal" : "",
                      ].filter(Boolean).join(" ")}
                      disabled={!isCurrent && !canMove}
                      onClick={() => (isCurrent ? toggleKnightMoves() : moveKnight(square))}
                      tabIndex={isCurrent ? -1 : undefined}
                      type="button"
                    >
                      {canMove && <span aria-hidden="true" className="hero__move-dot" />}
                    </button>
                  );
                })}
              </div>
              <motion.div
                className="hero__knight-token"
                style={{ x: fileX, y: rankY, z: 2 }}
              >
                <motion.span
                  aria-hidden="true"
                  className="hero__knight-shadow"
                  style={{ scaleX: shadowScale, opacity: shadowOpacity }}
                />
                <motion.button
                  aria-expanded={interactionActive}
                  aria-label={`${content.hero.knightControlLabel}: ${content.hero.squareFiles[currentSquare.file]}${content.hero.squareRanks[currentSquare.rank]}`}
                  className="hero__knight-control"
                  onClick={toggleKnightMoves}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "touch") return;
                    setHoveringKnight(true);
                    setMovesHoverActive(true);
                  }}
                  onPointerLeave={() => {
                    setHoveringKnight(false);
                  }}
                  style={{
                    y: knightLiftY,
                    z: reducedMotion ? 16 : knightLiftZ,
                    scaleX: bodyScaleX,
                    scaleY: bodyScaleY,
                    rotateX: reducedMotion ? 0 : tiltX,
                    rotateY: reducedMotion ? 0 : tiltY,
                  }}
                  type="button"
                >
                  <FontAwesomeKnight className="hero__knight-shape" />
                </motion.button>
              </motion.div>
            </div>
          </motion.div>
          <p className="hero__board-hint">{content.hero.knightHint}</p>
        </div>
      </div>
    </section>
  );
}
