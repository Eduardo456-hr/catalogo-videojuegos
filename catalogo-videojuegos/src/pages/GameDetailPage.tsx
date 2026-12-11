import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getGameCover } from '../assets/covers';
import Metadatos from '../components/Metadatos';
import { useAuth } from '../context/AuthContext';
import { getVideojuegos } from '../services/api';
import type { Videojuego } from '../types/game';
import {
  canUseWishlist,
  getGameReview,
  getWishlistIds,
  toggleWishlistId,
} from '../utils/gameExtras';

export default function GameDetailPage() {
  const { id } = useParams<{ id: string }>();
  const numericId = Number(id);
  const { user } = useAuth();

  const [games, setGames] = useState<Videojuego[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>(() => getWishlistIds());
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    let active = true;
    getVideojuegos()
      .then((data) => {
        if (active) setGames(data);
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'No se pudo cargar la información del videojuego.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const game = useMemo(
    () => games.find((item) => item.id === numericId) ?? null,
    [games, numericId]
  );

  const showWishlist = canUseWishlist(user?.rol);

  const handleToggleWishlist = () => {
    if (!game || !showWishlist) return;
    setWishlistIds(toggleWishlistId(game.id));
  };

  if (loading) {
    return (
      <main className="contenedor">
        <p role="status">Cargando detalle del videojuego...</p>
      </main>
    );
  }

  if (errorMsg) {
    return (
      <main className="contenedor">
        <p className="alert-error" role="alert">
          {errorMsg}
        </p>
        <Link to="/" className="btn-secondary">
          Volver al inicio
        </Link>
      </main>
    );
  }

  if (!game) {
    return (
      <main className="contenedor">
        <h1>Videojuego no encontrado</h1>
        <p className="section-subtitle">
          El título solicitado no existe o fue eliminado del catálogo.
        </p>
        <Link to="/" className="btn-primary">
          Volver al inicio
        </Link>
      </main>
    );
  }

  const priceNum = Number(game.precio);
  const formattedPrice = Number.isFinite(priceNum)
    ? `$${priceNum.toFixed(2)}`
    : `$${game.precio}`;
  const isWishlisted = wishlistIds.includes(game.id);
  const reviewText = getGameReview(game.id);
  const coverSrc = getGameCover(game.titulo, game.genero);
  const genres = game.genero
    .split(',')
    .map((g) => g.trim())
    .filter(Boolean);

  const backRoute = user?.rol === 'admin' ? '/admin' : '/invitado';

  return (
    <>
      <Metadatos
        titulo={`${game.titulo} — Detalle`}
        descripcion={`Consulta detalles, plataforma, géneros y precio de ${game.titulo} en GameVault.`}
      />

      <main className="contenedor game-detail-page">
        <div className="detail-top-actions">
          <Link to={backRoute} className="btn-secondary">
            ← Volver al catálogo
          </Link>
          {showWishlist && (
            <Link to="/deseados" className="btn-secondary">
              Lista de deseos ({wishlistIds.length})
            </Link>
          )}
        </div>

        <article className="game-detail-card">
          <img
            src={coverSrc}
            alt={`Portada de ${game.titulo}`}
            className="game-detail-cover"
            width={640}
            height={360}
          />

          <div className="game-detail-body">
            <div className="game-meta">
              <span className="tag-platform">{game.plataforma}</span>
              {genres.map((g) => (
                <span key={g} className="tag-genre">
                  {g}
                </span>
              ))}
              <span className="tag-year">{game.anio}</span>
            </div>

            <h1>{game.titulo}</h1>
            <p className="game-price">{formattedPrice}</p>

            <section className="game-detail-review" aria-label="Detalle y reseña">
              <h2>Detalle editorial</h2>
              <p>
                {reviewText ||
                  'Este título aún no tiene una reseña personalizada cargada por administración.'}
              </p>
            </section>

            {showWishlist && (
              <div className="game-actions">
                <button
                  type="button"
                  className="btn-primary"
                  aria-pressed={isWishlisted}
                  onClick={handleToggleWishlist}
                >
                  {isWishlisted
                    ? 'Quitar de lista de deseos'
                    : 'Añadir a lista de deseos'}
                </button>
              </div>
            )}
          </div>
        </article>
      </main>
    </>
  );
}