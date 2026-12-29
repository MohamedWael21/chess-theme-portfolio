import { CheckCircle2, GitBranch, Layers, Target } from "lucide-react";

export type CaseStudyEntry = {
  problem: string;
  built: string;
  decision: string;
  result: string;
};

type CaseStudySectionsProps = {
  study: CaseStudyEntry;
  variant: "editorial" | "compact";
};

const CHAPTERS = [
  {
    key: "problem",
    num: "01",
    label: "Problem",
    icon: Target,
    tone: "problem",
  },
  {
    key: "built",
    num: "02",
    label: "What I Built",
    icon: Layers,
    tone: "built",
  },
  {
    key: "decision",
    num: "03",
    label: "Key Decision",
    icon: GitBranch,
    tone: "decision",
  },
  {
    key: "result",
    num: "04",
    label: "Result",
    icon: CheckCircle2,
    tone: "result",
  },
] as const;

export default function CaseStudySections({
  study,
  variant,
}: CaseStudySectionsProps) {
  return (
    <div className={`cs-sections cs-sections--${variant}`}>
      {CHAPTERS.map((chapter) => {
        const Icon = chapter.icon;
        const body = study[chapter.key];

        if (variant === "editorial") {
          return (
            <section
              key={chapter.key}
              aria-labelledby={`cs-ch-${chapter.key}`}
              className={`cs-chapter cs-chapter--${chapter.tone}`}
            >
              <div aria-hidden="true" className="cs-chapter__rail">
                <span className="cs-chapter__node">
                  <Icon size={16} />
                </span>
                <span className="cs-chapter__line" />
              </div>

              <div className="cs-chapter__card">
                <div className="cs-chapter__header">
                  <span className="cs-chapter__num">{chapter.num}</span>
                  <h2 className="cs-chapter__title" id={`cs-ch-${chapter.key}`}>
                    {chapter.label}
                  </h2>
                </div>
                <p className="cs-chapter__body">{body}</p>
              </div>
            </section>
          );
        }

        return (
          <section
            key={chapter.key}
            aria-label={chapter.label}
            className={`cs-mini cs-mini--${chapter.tone}`}
          >
            <div className="cs-mini__header">
              <span aria-hidden="true" className="cs-mini__icon">
                <Icon size={13} />
              </span>
              <span aria-hidden="true" className="cs-mini__num">
                {chapter.num}
              </span>
              <h4 className="cs-mini__title">{chapter.label}</h4>
            </div>
            <p className="cs-mini__body">{body}</p>
          </section>
        );
      })}
    </div>
  );
}
