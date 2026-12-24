import {
  faChessBishop,
  faChessBoard,
  faChessKing,
  faChessKnight,
  faChessPawn,
  faChessQueen,
  faChessRook,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";

export type PieceName = "pawn" | "rook" | "knight" | "bishop" | "queen" | "king" | "board";

type ChessPieceProps = {
  name: PieceName;
  className?: string;
};

const pieceIcons: Record<PieceName, IconDefinition> = {
  pawn: faChessPawn,
  rook: faChessRook,
  knight: faChessKnight,
  bishop: faChessBishop,
  queen: faChessQueen,
  king: faChessKing,
  board: faChessBoard,
};

export default function ChessPiece({ name, className }: ChessPieceProps) {
  const [width, height, , , pathData] = pieceIcons[name].icon;
  const paths = Array.isArray(pathData) ? pathData : [pathData];

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="currentColor"
      focusable="false"
      viewBox={`0 0 ${width} ${height}`}
    >
      {paths.map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}
