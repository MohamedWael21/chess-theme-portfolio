"use client";

import Link from "next/link";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import type { MouseEvent, ReactNode } from "react";
import { useCallback } from "react";

type MagneticLinkProps = {
  href: string;
  children: ReactNode;
  variant: "primary" | "secondary";
  className?: string;
  dataCursor?: "view";
  download?: boolean;
};

export default function MagneticLink({
  href,
  children,
  variant,
  className,
  dataCursor,
  download,
}: MagneticLinkProps) {
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 280, damping: 22, mass: 0.2 });
  const springY = useSpring(y, { stiffness: 280, damping: 22, mass: 0.2 });

  const onPointerMove = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      if (reduceMotion || window.matchMedia("(pointer: coarse)").matches) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      x.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 8);
      y.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 8);
    },
    [reduceMotion, x, y],
  );

  const reset = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  const sharedClass = `action-link action-link--${variant}${className ? ` ${className}` : ""}`;

  return (
    <motion.div style={{ x: springX, y: springY }}>
      {download ? (
        <a
          className={sharedClass}
          data-cursor={dataCursor}
          download
          href={href}
          onPointerLeave={reset}
          onPointerMove={onPointerMove}
        >
          {children}
        </a>
      ) : (
        <Link
          className={sharedClass}
          data-cursor={dataCursor}
          href={href}
          onPointerLeave={reset}
          onPointerMove={onPointerMove}
        >
          {children}
        </Link>
      )}
    </motion.div>
  );
}
