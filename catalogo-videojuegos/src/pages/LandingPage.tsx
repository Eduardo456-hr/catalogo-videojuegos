import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GameCard from '../components/GameCard';
import Metadatos from '../components/Metadatos';
import { useAuth } from '../context/AuthContext';
import { getGeneros, getPlataformas, getVideojuegos } from '../services/api';
import type { Genero, Plataforma, Videojuego } from '../types/game';

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const [games, setGames] = useState<Videojuego[]>([]);
  const [platforms, setPlatforms] = useState<Plataforma[]>([]);
  const [genres, setGenres] = useState<Genero[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let active = true;
    async function loadLandingData() {
      try {
        setLoading(true);
        const [gamesData, platformsRes, genresRes] = await Promise.all([
          getVideojuegos(),
          getPlataformas(),
          getGeneros(),
        ]);
        if (!active) return;
        setGames(gamesData);
        setPlatforms(platformsRes.plataformas ?? []);
        setGenres(genresRes.generos ?? []);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'No se pudo cargar la información del catálogo.'
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadLandingData();
    return () => {
      active = false;
    };
  }, []);

  const panelDestino = user?.rol === 'admin' ? '/admin' : '/invitado';

  return (
    <>
      <Metadatos
        titulo="Inicio"
        descripcion="Explora nuestro catálogo de videojuegos organizado por plataformas, géneros, año de lanzamiento y precio."
      />

      <main className="contenedor landing">
        {/* Sección 1: Hero de producto */}
        <section className="hero-section" aria-labelledby="hero-title">
          <div className="hero-content">
            <span className="hero-badge">GameVault · Catálogo de Videojuegos</span>
            <h1 id="hero-title">
              Tu biblioteca curada de videojuegos por plataforma y género
            </h1>
            <p className="hero-lead">
              Descubre títulos destacados, compara precios y años de lanzamiento y
              administra el inventario de forma ágil desde un solo lugar.
            </p>
            <div className="hero-actions">
              {isAuthenticated && user ? (
                <Link to={panelDestino} className="btn-primary">
                  Ir al catálogo
                </Link>
              ) : (
                <Link to="/login" className="btn-primary">
                  Entrar al catálogo
                </Link>
              )}
              <Link to="/plataformas" className="btn-secondary">
                Explorar plataformas
              </Link>
            </div>
          </div>
        </section>

        {/* Sección 2: Plataformas y Géneros */}
        <section
          id="plataformas"
          className="info-section"
          aria-labelledby="platforms-genres-title"
        >
          <div className="section-header-row">
            <div>
              <h2 id="platforms-genres-title">Plataformas y Géneros</h2>
              <p className="section-subtitle">
                Encuentra juegos según tu consola o el estilo de partida que prefieras.
              </p>
            </div>
            <Link to="/plataformas" className="btn-secondary">
              Guía por consola
            </Link>
          </div>

          <div className="two-col-grid">
            <article className="info-card">
              <h3>Plataformas</h3>
              {platforms.length > 0 ? (
                <ul className="chip-list">
                  {platforms.map((p) => (
                    <li key={p.id} className="chip">
                      <strong>{p.nombre}</strong>
                      <span> · {p.fabricante}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>PC, PlayStation 5, Xbox Series X|S y Nintendo Switch.</p>
              )}
            </article>

            <article className="info-card">
              <h3>Géneros</h3>
              {genres.length > 0 ? (
                <ul className="genre-list">
                  {genres.map((g) => (
                    <li key={g.id}>
                      <strong>{g.nombre}:</strong> {g.descripcion}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>RPG, Acción, Roguelike, Estrategia y más.</p>
              )}
            </article>
          </div>
        </section>

        {/* Sección 3: Catálogo destacado */}
        <section
          className="info-section"
          aria-labelledby="featured-games-title"
        >
          <div className="section-header-row">
            <div>
              <h2 id="featured-games-title">Títulos Destacados</h2>
              <p className="section-subtitle">
                Selección actualizada de videojuegos disponibles en el catálogo.
              </p>
            </div>
            <Link to="/login" className="btn-secondary">
              Ver catálogo completo
            </Link>
          </div>

          {loading && <p role="status">Cargando videojuegos...</p>}
          {error && (
            <p className="alert-error" role="alert">
              {error}
            </p>
          )}

          {!loading && !error && (
            <div className="games-grid">
              {games.slice(0, 6).map((game) => (
                <GameCard key={game.id} game={game} canManage={false} />
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}