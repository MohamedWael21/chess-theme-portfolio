import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import ChessPiece from "@/components/pieces/ChessPiece";
import CaseStudyGallery from "@/components/ui/CaseStudyGallery";
import CaseStudySections from "@/components/ui/CaseStudySections";
import { caseStudies } from "@/data/caseStudies";
import { content, profile, projects } from "@/data/content";
import { projectScreenshots } from "@/data/projectScreenshots";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) {
    return { title: `Not Found | ${profile.name}` };
  }

  return {
    title: `${project.name} — Case Study | ${profile.name}`,
    description: project.summary,
  };
}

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

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const index = projects.findIndex((item) => item.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const study = caseStudies[project.slug];
  if (!study) notFound();

  const gallery = projectScreenshots[project.slug];
  const prevProject = projects[(index - 1 + projects.length) % projects.length];
  const nextProject = projects[(index + 1) % projects.length];

  return (
    <div className="cs-page" data-surface="dark">
      <div aria-hidden="true" className="cs-bg-grid" />
      <div aria-hidden="true" className="cs-bg-glow" />

      <header className="cs-topbar">
        <div className="cs-topbar__inner">
          <Link
            aria-label={content.navigation.logoLabel}
            className="cs-topbar__brand"
            href="/"
          >
            <span className="cs-topbar__avatar">
              <img
                alt=""
                className="cs-topbar__photo"
                decoding="async"
                height={210}
                src={content.navigation.logoSrc}
                width={210}
              />
            </span>
            <span className="cs-topbar__name">{profile.name}</span>
          </Link>

          <Link className="cs-topbar__back" data-cursor="view" href="/#projects">
            <ArrowLeft aria-hidden="true" size={16} />
            <span>Back to projects</span>
          </Link>
        </div>
      </header>

      <main className="cs-main" id="main-content">
        <div className="cs-container">
          <nav aria-label="Breadcrumb" className="cs-breadcrumb">
            <ol className="cs-breadcrumb__list">
              <li>
                <Link className="cs-breadcrumb__link" href="/">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="cs-breadcrumb__sep">
                /
              </li>
              <li>
                <Link className="cs-breadcrumb__link" href="/#projects">
                  Projects
                </Link>
              </li>
              <li aria-hidden="true" className="cs-breadcrumb__sep">
                /
              </li>
              <li aria-current="page" className="cs-breadcrumb__current">
                {project.name}
              </li>
            </ol>
          </nav>

          <section className="cs-hero">
            <div className="cs-hero__meta">
              <span className="project-badge">
                <ChessPiece
                  className="project-badge__icon"
                  name={project.piece}
                />
                <span>{project.categoryLabel}</span>
              </span>
              {project.roleNote && (
                <span className="cs-hero__role">{project.roleNote}</span>
              )}
              <span className="cs-hero__index">
                Case Study {String(index + 1).padStart(2, "0")} /{" "}
                {String(projects.length).padStart(2, "0")}
              </span>
            </div>

            <h1 className="cs-hero__title">{project.name}</h1>
            <p className="cs-hero__lead">{project.summary}</p>

            <div className="cs-hero__bar">
              <ul
                aria-label={`${project.name} tech stack`}
                className="project-tags cs-hero__tags"
              >
                {project.stack.map((tech) => (
                  <li key={tech} className="project-tag">
                    {tech}
                  </li>
                ))}
              </ul>

              <a
                aria-label={`View source code for ${project.name} on GitHub (opens in a new tab)`}
                className="project-btn project-btn--primary cs-hero__cta"
                data-cursor="view"
                href={project.repo}
                rel="noopener noreferrer"
                target="_blank"
              >
                <GithubGlyph />
                <span>View on GitHub</span>
                <ArrowUpRight aria-hidden="true" size={16} />
              </a>
            </div>
          </section>

          <section aria-label={`${project.name} screenshots`} className="cs-showcase">
            <CaseStudyGallery
              gallery={gallery}
              projectName={project.name}
              slug={project.slug}
            />
          </section>

          <section
            aria-label={`${project.name} case study`}
            className="cs-narrative"
          >
            <div className="cs-narrative__intro">
              <p className="cs-narrative__eyebrow">THE BREAKDOWN</p>
              <div className="cs-narrative__map" aria-hidden="true">
                <span>01 Problem</span>
                <span className="cs-narrative__map-sep">→</span>
                <span>02 Built</span>
                <span className="cs-narrative__map-sep">→</span>
                <span>03 Decision</span>
                <span className="cs-narrative__map-sep">→</span>
                <span>04 Result</span>
              </div>
            </div>

            <CaseStudySections study={study} variant="editorial" />
          </section>

          <nav aria-label="Adjacent case studies" className="cs-pager">
            <Link
              className="cs-pager__card cs-pager__card--prev"
              data-cursor="view"
              href={`/projects/${prevProject.slug}`}
            >
              <span className="cs-pager__dir">
                <ArrowLeft aria-hidden="true" size={14} />
                <span>Previous</span>
              </span>
              <span className="cs-pager__title">
                <ChessPiece
                  className="cs-pager__piece"
                  name={prevProject.piece}
                />
                <span>{prevProject.name}</span>
              </span>
            </Link>

            <Link
              className="cs-pager__card cs-pager__card--next"
              data-cursor="view"
              href={`/projects/${nextProject.slug}`}
            >
              <span className="cs-pager__dir">
                <span>Next</span>
                <ArrowRight aria-hidden="true" size={14} />
              </span>
              <span className="cs-pager__title">
                <span>{nextProject.name}</span>
                <ChessPiece
                  className="cs-pager__piece"
                  name={nextProject.piece}
                />
              </span>
            </Link>
          </nav>
        </div>
      </main>

      <div aria-hidden="true" className="nf-bottom-strip">
        {Array.from({ length: 8 }, (_, idx) => (
          <span
            key={idx}
            className={`nf-bottom-strip__sq${idx % 2 === 0 ? " nf-bottom-strip__sq--green" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}
