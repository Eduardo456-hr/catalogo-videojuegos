import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Metadatos from '../components/Metadatos';
import { getPlataformas } from '../services/api';
import type { Plataforma } from '../types/game';

interface PlatformGuide {
  bestGenres: string;
  summary: string;
}

const PLATFORM_GUIDES: Record<string, PlatformGuide> = {
  PC: {
    bestGenres: 'RPG, Estrategia, Roguelike y Shooters competitivos',
    summary:
      'Ideal para mundos abiertos detallados, gestión estratégica, altas tasas de cuadros y control preciso con teclado y ratón o mando.',
  },
  'PlayStation 5': {
    bestGenres: 'Acción, Aventura narrativa y RPG de alto presupuesto',
    summary:
      'Destaca en experiencias cinematográficas de acción en tercera persona, tiempos de carga ágiles y retroalimentación háptica.',
  },
  'Xbox Series X|S': {
    bestGenres: 'Acción, Deportes, Carreras y Multijugador',
    summary:
      'Pensada para sesiones dinámicas, partidas rápidas entre títulos y entornos competitivos o deportivos fluidos.',
  },
  'Nintendo Switch': {
    bestGenres: 'Roguelike, Plataformas, Aventura y Cooperativo local',
    summary:
      'Su formato híbrido portátil/sobremesa encaja especialmente bien con partidas cortas de roguelike, indies y juego compartido.',
  },
};

export default function PlatformsPage() {
  const [platforms, setPlatforms] = useState<Plataforma[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    let active = true;
    getPlataformas()
      .then((res) => {
        if (!active) return;
        if (res.success && Array.isArray(res.plataformas)) {
          setPlatforms(res.plataformas);
        } else {
          setErrorMsg(res.message || 'No se pudieron cargar las plataformas.');
        }
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error ? err.message : 'Error al consultar plataformas.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Metadatos
        titulo="Plataformas y Recomendaciones"
        descripcion="Conoce las plataformas disponibles en GameVault y qué géneros de videojuegos destacan mejor en cada una."
      />

      <main className="contenedor platforms-page">
        <section className="page-header" aria-labelledby="platforms-heading">
          <div>
            <span className="hero-badge">Guía de Ecosistemas</span>
            <h1 id="platforms-heading">Plataformas y Géneros Ideales</h1>
            <p className="section-subtitle">
              Descripción de las plataformas registradas y qué tipos de juegos se
              aprovechan mejor en cada entorno.
            </p>
          </div>
          <Link to="/login" className="btn-primary">
            Ver Catálogo
          </Link>
        </section>

        {loading && <p role="status">Cargando plataformas...</p>}
        {errorMsg && (
          <p className="alert-error" role="alert">
            {errorMsg}
          </p>
        )}

        {!loading && !errorMsg && (
          <section className="platforms-grid" aria-label="Listado de plataformas">
            {platforms.map((item) => {
              const guide = PLATFORM_GUIDES[item.nombre] ?? {
                bestGenres: 'Acción, Aventura y RPG',
                summary:
                  'Plataforma compatible con títulos variados del catálogo según el estilo de juego buscado.',
              };

              return (
                <article key={item.id} className="info-card platform-card">
                  <div className="platform-top">
                    <h2>{item.nombre}</h2>
                    <span className="tag-platform">{item.fabricante}</span>
                  </div>
                  <p className="platform-summary">{guide.summary}</p>
                  <p className="platform-best">
                    <strong>Géneros recomendados:</strong> {guide.bestGenres}
                  </p>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </>
  );
}