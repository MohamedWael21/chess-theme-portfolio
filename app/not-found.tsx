import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Compass } from "lucide-react";
import ChessPiece from "@/components/pieces/ChessPiece";
import { content, profile } from "@/data/content";

export const metadata: Metadata = {
  title: content.notFound.metadata.title,
  description: content.notFound.metadata.description,
};

const BOARD_ROWS = [0, 1, 2, 3] as const;
const BOARD_COLS = [0, 1, 2, 3] as const;

export default function NotFound() {
  const c = content.notFound;

  return (
    <div className="nf-page" data-surface="dark">
      <div aria-hidden="true" className="nf-bg-grid" />
      <div aria-hidden="true" className="nf-bg-glow" />

      <header className="nf-header">
        <Link
          aria-label={content.navigation.logoLabel}
          className="nf-brand"
          href="/"
        >
          <span className="nf-brand__avatar">
            <img
              alt=""
              className="nf-brand__photo"
              decoding="async"
              height={210}
              src={content.navigation.logoSrc}
              width={210}
            />
          </span>
          <span className="nf-brand__name">{profile.name}</span>
        </Link>

        <span aria-hidden="true" className="nf-status-pill">
          <span className="nf-status-pill__dot" />
          <span>404 · Out of bounds</span>
        </span>
      </header>

      <main className="nf-main" id="main-content">
        <section aria-labelledby="nf-heading" className="nf-layout">
          <div className="nf-copy">
            <p className="nf-eyebrow">{c.eyebrow}</p>

            <div aria-hidden="true" className="nf-code-row">
              <span className="nf-code">4</span>
              <span className="nf-code-square">
                <span className="nf-code-square__glyph">??</span>
              </span>
              <span className="nf-code">4</span>
            </div>

            <h1 className="nf-heading" id="nf-heading">
              {c.heading}
            </h1>

            <p className="nf-desc">{c.description}</p>

            <div className="nf-actions">
              <Link
                className="nf-btn nf-btn--primary"
                data-cursor="view"
                href={c.primaryCta.href}
              >
                <ArrowLeft aria-hidden="true" size={17} />
                <span>{c.primaryCta.label}</span>
              </Link>
              <Link
                className="nf-btn nf-btn--secondary"
                data-cursor="view"
                href={c.secondaryCta.href}
              >
                <Compass aria-hidden="true" size={17} />
                <span>{c.secondaryCta.label}</span>
              </Link>
            </div>

            <nav aria-label={c.quickJumpLabel} className="nf-moves">
              <p className="nf-moves__label">{c.quickJumpLabel}</p>
              <ul className="nf-moves__list">
                {c.quickJumps.map((item) => (
                  <li key={item.href}>
                    <Link
                      className="nf-move-link"
                      data-cursor="view"
                      href={item.href}
                    >
                      <span aria-hidden="true" className="nf-move-link__num">
                        {item.notation}
                      </span>
                      <ChessPiece
                        className="nf-move-link__piece"
                        name={item.piece}
                      />
                      <span className="nf-move-link__text">{item.label}</span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="nf-move-link__arrow"
                        size={14}
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="nf-visual">
            <div className="nf-board-card">
              <div
                aria-label={c.board.ariaLabel}
                className="nf-board-stage"
                role="group"
              >
                <div className="nf-board-grid">
                  {BOARD_ROWS.map((row) =>
                    BOARD_COLS.map((col) => {
                      // File e=5..h=8, Rank 4..1 -> even sum is dark green
                      const fileNum = 5 + col;
                      const rankNum = 4 - row;
                      const isDark = (fileNum + rankNum) % 2 === 0;
                      const isOrigin = row === 1 && col === 2; // g3
                      const fileLabel = row === 3 ? c.board.files[col] : null;
                      const rankLabel = col === 0 ? c.board.ranks[row] : null;

                      return (
                        <div
                          key={`${row}-${col}`}
                          aria-hidden="true"
                          className={`nf-sq${isDark ? " nf-sq--dark" : " nf-sq--light"}${isOrigin ? " nf-sq--origin" : ""}`}
                          style={{ gridColumn: col + 1, gridRow: row + 1 }}
                        >
                          {rankLabel && (
                            <span className="nf-sq__coord nf-sq__coord--rank">
                              {rankLabel}
                            </span>
                          )}
                          {fileLabel && (
                            <span className="nf-sq__coord nf-sq__coord--file">
                              {fileLabel}
                            </span>
                          )}
                          {isOrigin && <span className="nf-origin-dot" />}
                        </div>
                      );
                    }),
                  )}

                  {/* Solid board border frame covering only columns 1..4 */}
                  <div aria-hidden="true" className="nf-board-border" />

                  {/* Phantom off-board square i4 (row 0, col 4 -> +2 files, +1 rank from g3) */}
                  <Link
                    aria-label={c.board.rescueLabel}
                    className="nf-phantom-sq"
                    data-cursor="knight"
                    href="/"
                    style={{ gridColumn: 5, gridRow: 1 }}
                  >
                    <span aria-hidden="true" className="nf-phantom-sq__coord">
                      i4??
                    </span>
                    <span aria-hidden="true" className="nf-phantom-sq__knight">
                      <ChessPiece className="nf-knight-svg" name="knight" />
                    </span>
                    <span aria-hidden="true" className="nf-phantom-sq__hint">
                      rescue
                    </span>
                  </Link>

                  {/* Exact L-path from g3 center (250,150) to i4 bottom edge (450,97) */}
                  <svg
                    aria-hidden="true"
                    className="nf-path-overlay"
                    fill="none"
                    viewBox="0 0 500 400"
                  >
                    <path
                      d="M 250 150 H 426 Q 450 150 450 126 V 106"
                      stroke="rgba(30, 29, 26, 0.72)"
                      strokeLinecap="round"
                      strokeWidth="9"
                    />
                    <path
                      d="M 439 114 L 450 98 L 461 114"
                      stroke="rgba(30, 29, 26, 0.72)"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="9"
                    />
                    <path
                      className="nf-path-line"
                      d="M 250 150 H 426 Q 450 150 450 126 V 106"
                      stroke="currentColor"
                      strokeDasharray="10 8"
                      strokeLinecap="round"
                      strokeWidth="4"
                    />
                    <path
                      className="nf-path-arrow"
                      d="M 439 114 L 450 98 L 461 114"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="4"
                    />
                    <circle
                      cx="250"
                      cy="150"
                      fill="#1e1d1a"
                      r="11"
                    />
                    <circle
                      cx="250"
                      cy="150"
                      fill="currentColor"
                      r="7"
                    />
                  </svg>
                </div>
              </div>

              <div className="nf-board-footer">
                <span className="nf-blunder-badge">{c.board.notation}</span>
                <span className="nf-board-caption">{c.board.caption}</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <div aria-hidden="true" className="nf-bottom-strip">
        {Array.from({ length: 8 }, (_, index) => (
          <span
            key={index}
            className={`nf-bottom-strip__sq${index % 2 === 0 ? " nf-bottom-strip__sq--green" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}
