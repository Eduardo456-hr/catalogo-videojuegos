import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import GameCard from '../components/GameCard';
import Metadatos from '../components/Metadatos';
import { getVideojuegos } from '../services/api';
import type { Videojuego } from '../types/game';
import { getWishlistIds, toggleWishlistId } from '../utils/gameExtras';

type PriceSortOrder = 'NONE' | 'PRICE_ASC' | 'PRICE_DESC';

export default function GuestCatalogPage() {
  const [games, setGames] = useState<Videojuego[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>(() => getWishlistIds());
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('ALL');
  const [selectedGenre, setSelectedGenre] = useState<string>('ALL');
  const [priceSort, setPriceSort] = useState<PriceSortOrder>('NONE');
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
              : 'No se pudo cargar el catálogo de videojuegos.'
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

  const platformOptions = useMemo(() => {
    return Array.from(
      new Set(games.map((g) => g.plataforma.trim()).filter(Boolean))
    );
  }, [games]);

  const genreOptions = useMemo(() => {
    const allGenres = games.flatMap((g) =>
      g.genero
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
    );
    return Array.from(new Set(allGenres));
  }, [games]);

  const visibleGames = useMemo(() => {
    const filtered = games.filter((game) => {
      const matchesPlatform =
        selectedPlatform === 'ALL' || game.plataforma === selectedPlatform;

      const gameGenres = game.genero
        .split(',')
        .map((item) => item.trim().toLowerCase());
      const matchesGenre =
        selectedGenre === 'ALL' ||
        gameGenres.includes(selectedGenre.toLowerCase());

      const term = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !term ||
        game.titulo.toLowerCase().includes(term) ||
        game.plataforma.toLowerCase().includes(term) ||
        game.genero.toLowerCase().includes(term);

      return matchesPlatform && matchesGenre && matchesSearch;
    });

    if (priceSort === 'PRICE_ASC') {
      return [...filtered].sort((a, b) => Number(a.precio) - Number(b.precio));
    }
    if (priceSort === 'PRICE_DESC') {
      return [...filtered].sort((a, b) => Number(b.precio) - Number(a.precio));
    }
    return filtered;
  }, [games, selectedPlatform, selectedGenre, searchTerm, priceSort]);

  const handleToggleWishlist = (gameId: number) => {
    setWishlistIds(toggleWishlistId(gameId));
  };

  return (
    <>
      <Metadatos
        titulo="Catálogo (Rol Invitado)"
        descripcion="Consulta el catálogo de videojuegos, filtra por plataforma o género y arma tu lista de deseos."
        privado
      />

      <main className="contenedor guest-page">
        <section className="page-header" aria-labelledby="guest-heading">
          <div>
            <span className="role-pill guest-pill">Rol: Invitado · Solo lectura</span>
            <h1 id="guest-heading">Catálogo de Videojuegos</h1>
            <p className="section-subtitle">
              Explora los títulos, revisa su detalle y añade los que quieras a tu lista de deseos.
              Crear, editar o eliminar registros del catálogo está reservado para administración.
            </p>
            <div className="hero-actions">
              <Link to="/deseados" className="btn-secondary">
                Ver lista de deseos ({wishlistIds.length})
              </Link>
            </div>
          </div>
          <div className="stats-box">
            <strong>{visibleGames.length}</strong>
            <span>Títulos visibles</span>
          </div>
        </section>

        <section className="filters-bar" aria-label="Filtros de consulta">
          <div className="form-field">
            <label htmlFor="guest-buscar">Buscar título o plataforma</label>
            <input
              id="guest-buscar"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Ej. Hades, PlayStation 5..."
            />
          </div>

          <div className="form-field">
            <label htmlFor="guest-plataforma">Plataforma</label>
            <select
              id="guest-plataforma"
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
            >
              <option value="ALL">Todas las plataformas</option>
              {platformOptions.map((plat) => (
                <option key={plat} value={plat}>
                  {plat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="guest-genero">Género</label>
            <select
              id="guest-genero"
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
            >
              <option value="ALL">Todos los géneros</option>
              {genreOptions.map((genre) => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="guest-orden-precio">Ordenar por precio</label>
            <select
              id="guest-orden-precio"
              value={priceSort}
              onChange={(e) => setPriceSort(e.target.value as PriceSortOrder)}
            >
              <option value="NONE">Por defecto</option>
              <option value="PRICE_ASC">Menor a mayor precio</option>
              <option value="PRICE_DESC">Mayor a menor precio</option>
            </select>
          </div>
        </section>

        {loading && <p role="status">Cargando catálogo...</p>}
        {errorMsg && (
          <p className="alert-error" role="alert">
            {errorMsg}
          </p>
        )}

        {!loading && !errorMsg && (
          <section aria-label="Listado de videojuegos">
            {visibleGames.length === 0 ? (
              <p className="empty-state">
                No se encontraron videojuegos con ese criterio.
              </p>
            ) : (
              <div className="games-grid">
                {visibleGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    canManage={false}
                    isWishlisted={wishlistIds.includes(game.id)}
                    onToggleWishlist={handleToggleWishlist}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </>
  );
}