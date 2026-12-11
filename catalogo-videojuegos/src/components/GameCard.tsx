import { Link } from 'react-router-dom';
import { getGameCover } from '../assets/covers';
import type { Videojuego } from '../types/game';

interface GameCardProps {
  game: Videojuego;
  canManage?: boolean;
  isWishlisted?: boolean;
  showWishlistButton?: boolean;
  onToggleWishlist?: (gameId: number) => void;
  onEdit?: (game: Videojuego) => void;
  onRequestDelete?: (game: Videojuego) => void;
}

export default function GameCard({
  game,
  canManage = false,
  isWishlisted = false,
  showWishlistButton = true,
  onToggleWishlist,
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
      <Link to={`/juego/${game.id}`} className="game-cover-link">
        <img
          src={coverSrc}
          alt={`Portada de ${game.titulo} en ${game.plataforma}`}
          className="game-cover"
          width={480}
          height={270}
        />
      </Link>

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

        <h3 className="game-title">
          <Link to={`/juego/${game.id}`}>{game.titulo}</Link>
        </h3>

        <p className="game-price" aria-label="Precio del videojuego">
          {formattedPrice}
        </p>

        <div className="game-actions">
          <Link to={`/juego/${game.id}`} className="btn-secondary">
            Ver detalle
          </Link>

          {showWishlistButton && onToggleWishlist && (
            <button
              type="button"
              className="btn-secondary"
              aria-pressed={isWishlisted}
              onClick={() => onToggleWishlist(game.id)}
            >
              {isWishlisted ? 'En deseados' : '+ Deseados'}
            </button>
          )}

          {canManage && (
            <>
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
            </>
          )}
        </div>
      </div>
    </article>
  );
}