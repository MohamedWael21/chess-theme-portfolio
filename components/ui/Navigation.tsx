"use client";

import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import ChessPiece from "@/components/pieces/ChessPiece";
import { content } from "@/data/content";

const navigationItems = content.navigation.items;
const sectionIdToNavHref: Record<string, string | null> = {
  home: null,
  projects: "#projects",
  about: "#about",
  skills: "#skills",
  contact: "#contact",
};

export default function Navigation() {
  const [activeHref, setActiveHref] = useState<string | null>(null);
  const [isLightSurface, setIsLightSurface] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const reduceMotion = useReducedMotion();
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const previousScrollY = useRef(0);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const clamped = Math.max(0, Math.min(latest, maxScroll));
    const difference = clamped - previousScrollY.current;
    if (Math.abs(difference) > 6) {
      if (clamped > 120 && difference > 0) setHidden(true);
      else if (difference < 0 || clamped <= 120) setHidden(false);
      previousScrollY.current = clamped;
    }
  });

  useEffect(() => {
    let rafId = 0;
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section[id]"));
    if (sections.length === 0) return;

    const updateNavState = () => {
      const activeProbeY = Math.min(window.innerHeight * 0.32, 260);
      const surfaceProbeY = 44;

      let activeSection = sections[0];
      let surfaceSection = sections[0];

      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= activeProbeY && rect.bottom > activeProbeY) {
          activeSection = section;
        }
        if (rect.top <= surfaceProbeY && rect.bottom > surfaceProbeY) {
          surfaceSection = section;
        }
      }

      const nextActive = sectionIdToNavHref[activeSection.id] ?? null;
      const nextLight = surfaceSection.dataset.surface === "light";

      setActiveHref((current) => (current === nextActive ? current : nextActive));
      setIsLightSurface((current) => (current === nextLight ? current : nextLight));
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateNavState();
      });
    };

    updateNavState();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const focusFrame = window.requestAnimationFrame(() => {
      menuRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key !== "Tab" || !menuRef.current) return;
      const focusable = Array.from(
        menuRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const closeMenu = () => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  };

  return (
    <motion.header
      animate={menuOpen ? { y: 0, opacity: 1 } : { y: hidden ? "-110%" : 0, opacity: hidden ? 0 : 1 }}
      aria-hidden={hidden && !menuOpen}
      className={`navigation${isLightSurface && !menuOpen ? " navigation--light" : ""}`}
      inert={hidden && !menuOpen}
      transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link
        aria-label={content.navigation.logoLabel}
        className="navigation__brand"
        href={content.navigation.homeHref}
        onClick={menuOpen ? closeMenu : undefined}
      >
        <span aria-hidden="true" className="navigation__brand-mark">
          <img
            alt=""
            className="navigation__brand-photo"
            decoding="async"
            height={210}
            src={content.navigation.logoSrc}
            width={210}
          />
        </span>
      </Link>
      <nav aria-label={content.navigation.mainLabel} className="navigation__links">
        {navigationItems.map((item) => (
          <Link
            key={item.href}
            aria-current={activeHref === item.href ? "location" : undefined}
            className="navigation__link"
            href={item.href}
          >
            <ChessPiece
              className="navigation__link-icon"
              name={item.piece}
            />
            <span>{item.label}</span>
            {activeHref === item.href && (
              <motion.span
                className="navigation__underline"
                layoutId="navigation-underline"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
          </Link>
        ))}
      </nav>
      <button
        ref={menuButtonRef}
        aria-expanded={menuOpen}
        aria-label={menuOpen ? content.navigation.closeMenuLabel : content.navigation.menuLabel}
        className="navigation__menu-button"
        onClick={() => setMenuOpen((open) => !open)}
        type="button"
      >
        <span aria-hidden="true" className="navigation__menu-icon" />
      </button>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            ref={menuRef}
            animate={{ opacity: 1 }}
            aria-label={content.navigation.mainLabel}
            aria-modal="true"
            className="mobile-menu"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            onClick={(event) => {
              if (event.target === event.currentTarget) closeMenu();
            }}
            role="dialog"
            transition={{ duration: reduceMotion ? 0.12 : 0.2 }}
          >
            <nav className="mobile-menu__links">
              {navigationItems.map((item, index) => (
                <motion.div
                  key={item.href}
                  animate={{ opacity: 1, y: 0 }}
                  initial={{ opacity: 0, y: 18 }}
                  transition={{
                    duration: reduceMotion ? 0.12 : 0.32,
                    delay: reduceMotion ? 0 : index * 0.055,
                  }}
                >
                  <Link
                    className="mobile-menu__link"
                    href={item.href}
                    onClick={closeMenu}
                  >
                    <ChessPiece
                      className="mobile-menu__link-icon"
                      name={item.piece}
                    />
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
