import { useEffect, useMemo, useState } from 'react';
import GameCard from '../components/GameCard';
import Metadatos from '../components/Metadatos';
import { getVideojuegos } from '../services/api';
import type { Videojuego } from '../types/game';

export default function GuestCatalogPage() {
  const [games, setGames] = useState<Videojuego[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedGenre, setSelectedGenre] = useState<string>('ALL');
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
    return games.filter((game) => {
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
      return matchesGenre && matchesSearch;
    });
  }, [games, selectedGenre, searchTerm]);

  return (
    <>
      <Metadatos
        titulo="Catálogo (Rol Invitado)"
        descripcion="Consulta el catálogo de videojuegos en modo de solo lectura."
        privado
      />

      <main className="contenedor guest-page">
        <section className="page-header" aria-labelledby="guest-heading">
          <div>
            <span className="role-pill guest-pill">Rol: Invitado · Solo lectura</span>
            <h1 id="guest-heading">Catálogo de Videojuegos</h1>
            <p className="section-subtitle">
              Tu perfil permite visualizar los títulos disponibles. Las opciones de
              crear, editar, eliminar y administrar usuarios están restringidas.
            </p>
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
            <label htmlFor="guest-genero">Filtrar por género</label>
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
                  <GameCard key={game.id} game={game} canManage={false} />
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </>
  );
}