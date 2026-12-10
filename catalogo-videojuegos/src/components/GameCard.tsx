import { getGameCover } from '../assets/covers';
import type { Videojuego } from '../types/game';

interface GameCardProps {
  game: Videojuego;
  canManage?: boolean;
  onEdit?: (game: Videojuego) => void;
  onRequestDelete?: (game: Videojuego) => void;
}

export default function GameCard({
  game,
  canManage = false,
  onEdit,
  onRequestDelete,
}: GameCardProps) {
  const numericPrice = Number(game.precio);
  const formattedPrice = Number.isFinite(numericPrice)
    ? `$${numericPrice.toFixed(2)}`
    : `$${game.precio}`;

  const coverSrc = getGameCover(game.titulo, game.genero);
  const genreBadges = game.genero
    .split(',')
    .map((g) => g.trim())
    .filter(Boolean);

  return (
    <article className="game-card">
      <img
        src={coverSrc}
        alt={`Portada de ${game.titulo} en ${game.plataforma}`}
        className="game-cover"
        width={480}
        height={270}
      />

      <div className="game-body">
        <div className="game-meta">
          <span className="tag-platform">{game.plataforma}</span>
          {genreBadges.map((genre) => (
            <span key={genre} className="tag-genre">
              {genre}
            </span>
          ))}
          <span className="tag-year">{game.anio}</span>
        </div>

        <h3 className="game-title">{game.titulo}</h3>
        <p className="game-price" aria-label="Precio del videojuego">
          {formattedPrice}
        </p>

        {canManage && (
          <div className="game-actions">
            <button
              type="button"
              className="btn-edit"
              onClick={() => onEdit?.(game)}
            >
              Editar
            </button>
            <button
              type="button"
              className="btn-delete"
              onClick={() => onRequestDelete?.(game)}
            >
              Eliminar
            </button>
          </div>
        )}
      </div>
    </article>
  );
}