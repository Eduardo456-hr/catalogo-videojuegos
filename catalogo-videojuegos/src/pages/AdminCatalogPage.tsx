import { useCallback, useEffect, useMemo, useState } from 'react';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import GameCard from '../components/GameCard';
import GameForm from '../components/GameForm';
import Metadatos from '../components/Metadatos';
import {
  createVideojuego,
  deleteVideojuego,
  getGeneros,
  getPlataformas,
  getVideojuegos,
  updateVideojuego,
} from '../services/api';
import type { Genero, Plataforma, Videojuego, VideojuegoInput } from '../types/game';

type PriceSortOrder = 'NONE' | 'PRICE_ASC' | 'PRICE_DESC';

export default function AdminCatalogPage() {
  const [games, setGames] = useState<Videojuego[]>([]);
  const [platforms, setPlatforms] = useState<Plataforma[]>([]);
  const [genres, setGenres] = useState<Genero[]>([]);
  const [editingGame, setEditingGame] = useState<Videojuego | null>(null);
  const [gameToDelete, setGameToDelete] = useState<Videojuego | null>(null);

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('ALL');
  const [selectedGenre, setSelectedGenre] = useState<string>('ALL');
  const [priceSort, setPriceSort] = useState<PriceSortOrder>('NONE');

  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [feedbackError, setFeedbackError] = useState<string>('');
  const [feedbackSuccess, setFeedbackSuccess] = useState<string>('');

  const loadCatalog = useCallback(async () => {
    try {
      setLoading(true);
      setFeedbackError('');
      const [gamesData, platformsRes, genresRes] = await Promise.all([
        getVideojuegos(),
        getPlataformas(),
        getGeneros(),
      ]);
      setGames(gamesData);
      setPlatforms(platformsRes.plataformas ?? []);
      setGenres(genresRes.generos ?? []);
    } catch (err) {
      setFeedbackError(
        err instanceof Error ? err.message : 'Error al cargar el catálogo.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const handleSubmitGame = async (payload: VideojuegoInput) => {
    setFeedbackError('');
    setFeedbackSuccess('');

    try {
      setSubmitting(true);
      if (editingGame && payload.id) {
        await updateVideojuego(payload);
        setFeedbackSuccess(`"${payload.titulo}" fue actualizado correctamente.`);
        setEditingGame(null);
      } else {
        await createVideojuego(payload);
        setFeedbackSuccess(`"${payload.titulo}" fue agregado al catálogo.`);
      }
      await loadCatalog();
    } catch (err) {
      setFeedbackError(
        err instanceof Error ? err.message : 'No se pudo guardar el registro.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDeleteGame = async () => {
    if (!gameToDelete) return;

    setFeedbackError('');
    setFeedbackSuccess('');

    try {
      setSubmitting(true);
      await deleteVideojuego(gameToDelete.id);
      if (editingGame?.id === gameToDelete.id) {
        setEditingGame(null);
      }
      setFeedbackSuccess(`"${gameToDelete.titulo}" fue eliminado del catálogo.`);
      setGameToDelete(null);
      await loadCatalog();
    } catch (err) {
      setFeedbackError(
        err instanceof Error ? err.message : 'No se pudo eliminar el registro.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const platformFilterOptions = useMemo(() => {
    const fromDb = platforms.map((p) => p.nombre);
    const fromGames = games.map((g) => g.plataforma);
    return Array.from(new Set([...fromDb, ...fromGames])).filter(Boolean);
  }, [platforms, games]);

  const genreFilterOptions = useMemo(() => {
    const fromDb = genres.map((g) => g.nombre);
    const fromGames = games.flatMap((g) =>
      g.genero
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
    );
    return Array.from(new Set([...fromDb, ...fromGames])).filter(Boolean);
  }, [genres, games]);

  const filteredGames = useMemo(() => {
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
        game.genero.toLowerCase().includes(term) ||
        game.plataforma.toLowerCase().includes(term);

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

  return (
    <>
      <Metadatos
        titulo="Administración del Catálogo"
        descripcion="Gestiona los videojuegos, plataformas y géneros disponibles en GameVault."
        privado
      />

      <main className="contenedor admin-page">
        <section className="page-header" aria-labelledby="admin-heading">
          <div>
            <span className="role-pill admin-pill">Administración</span>
            <h1 id="admin-heading">Gestión de Videojuegos</h1>
            <p className="section-subtitle">
              Crea, edita o elimina títulos del catálogo de forma rápida y ordenada.
            </p>
          </div>
          <div className="stats-box">
            <strong>{games.length}</strong>
            <span>Títulos registrados</span>
          </div>
        </section>

        {feedbackSuccess && (
          <p className="alert-success" role="status">
            {feedbackSuccess}
          </p>
        )}

        {feedbackError && (
          <p className="alert-error" role="alert">
            {feedbackError}
          </p>
        )}

        <section className="admin-layout" aria-label="Formulario y listado del catálogo">
          <div className="form-column">
            <GameForm
              initialGame={editingGame}
              plataformas={platforms}
              generos={genres}
              submitting={submitting}
              onSubmitGame={handleSubmitGame}
              onCancel={() => setEditingGame(null)}
            />
          </div>

          <div className="list-column">
            <div className="filters-bar">
              <div className="form-field">
                <label htmlFor="buscar-juego">Buscar por título o género</label>
                <input
                  id="buscar-juego"
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Ej. Witcher, RPG, Acción..."
                />
              </div>

              <div className="form-field">
                <label htmlFor="filtro-plataforma">Plataforma</label>
                <select
                  id="filtro-plataforma"
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value)}
                >
                  <option value="ALL">Todas las plataformas</option>
                  {platformFilterOptions.map((plat) => (
                    <option key={plat} value={plat}>
                      {plat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="filtro-genero">Género</label>
                <select
                  id="filtro-genero"
                  value={selectedGenre}
                  onChange={(e) => setSelectedGenre(e.target.value)}
                >
                  <option value="ALL">Todos los géneros</option>
                  {genreFilterOptions.map((genre) => (
                    <option key={genre} value={genre}>
                      {genre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="orden-precio">Ordenar por precio</label>
                <select
                  id="orden-precio"
                  value={priceSort}
                  onChange={(e) => setPriceSort(e.target.value as PriceSortOrder)}
                >
                  <option value="NONE">Por defecto</option>
                  <option value="PRICE_ASC">Menor a mayor precio</option>
                  <option value="PRICE_DESC">Mayor a menor precio</option>
                </select>
              </div>
            </div>

            {loading ? (
              <p role="status">Cargando registros...</p>
            ) : filteredGames.length === 0 ? (
              <p className="empty-state">
                No hay videojuegos que coincidan con el filtro actual.
              </p>
            ) : (
              <div className="games-grid">
                {filteredGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    canManage
                    showWishlistButton={false}
                    onEdit={(selected) => {
                      setEditingGame(selected);
                      setFeedbackError('');
                      setFeedbackSuccess('');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onRequestDelete={(selected) => {
                      setFeedbackError('');
                      setFeedbackSuccess('');
                      setGameToDelete(selected);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <ConfirmDeleteModal
          game={gameToDelete}
          deleting={submitting}
          onConfirm={() => void confirmDeleteGame()}
          onCancel={() => setGameToDelete(null)}
        />
      </main>
    </>
  );
}