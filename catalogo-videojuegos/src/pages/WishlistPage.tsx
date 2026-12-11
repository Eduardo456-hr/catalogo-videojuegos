import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import GameCard from '../components/GameCard';
import Metadatos from '../components/Metadatos';
import { getVideojuegos } from '../services/api';
import type { Videojuego } from '../types/game';
import { getWishlistIds, toggleWishlistId } from '../utils/gameExtras';

export default function WishlistPage() {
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
              : 'No se pudo cargar tu lista de deseos.'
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

  const wishedGames = useMemo(
    () => games.filter((game) => wishlistIds.includes(game.id)),
    [games, wishlistIds]
  );

  const handleToggle = (gameId: number) => {
    setWishlistIds(toggleWishlistId(gameId));
  };

  return (
    <>
      <Metadatos
        titulo="Lista de Deseos"
        descripcion="Revisa y administra los videojuegos guardados en tu lista de deseos."
      />

      <main className="contenedor wishlist-page">
        <section className="page-header" aria-labelledby="wishlist-heading">
          <div>
            <span className="role-pill guest-pill">Lista personal</span>
            <h1 id="wishlist-heading">Lista de Deseos</h1>
            <p className="section-subtitle">
              Guarda los títulos que te interesan para consultarlos rápidamente desde este navegador.
            </p>
          </div>
          <div className="stats-box">
            <strong>{wishedGames.length}</strong>
            <span>Juegos guardados</span>
          </div>
        </section>

        {loading && <p role="status">Cargando lista de deseos...</p>}
        {errorMsg && (
          <p className="alert-error" role="alert">
            {errorMsg}
          </p>
        )}

        {!loading && !errorMsg && (
          <>
            {wishedGames.length === 0 ? (
              <div className="empty-state">
                <p>Todavía no tienes juegos en tu lista de deseos.</p>
                <Link to="/invitado" className="btn-primary">
                  Explorar catálogo
                </Link>
              </div>
            ) : (
              <div className="games-grid">
                {wishedGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    canManage={false}
                    isWishlisted
                    onToggleWishlist={handleToggle}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}