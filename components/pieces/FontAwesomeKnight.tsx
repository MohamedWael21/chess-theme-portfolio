import { faChessKnight } from "@fortawesome/free-solid-svg-icons";

type FontAwesomeKnightProps = {
  className?: string;
  gradientId?: string;
};

const [width, height, , , pathData] = faChessKnight.icon;
const paths = Array.isArray(pathData) ? pathData : [pathData];

export default function FontAwesomeKnight({
  className,
  gradientId = "hero-knight-shading",
}: FontAwesomeKnightProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      focusable="false"
      viewBox={`0 0 ${width} ${height}`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" x2="100%" y1="0%" y2="100%">
          <stop offset="0%" stopColor="#b0d978" />
          <stop offset="38%" stopColor="#81b64c" />
          <stop offset="100%" stopColor="#3e632c" />
        </linearGradient>
      </defs>
      {paths.map((path) => (
        <path key={path} d={path} fill={`url(#${gradientId})`} />
      ))}
    </svg>
  );
}
