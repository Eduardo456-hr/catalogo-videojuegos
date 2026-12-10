import { Link } from 'react-router-dom';
import Metadatos from '../components/Metadatos';

export default function NotFoundPage() {
  return (
    <>
      <Metadatos
        titulo="404 - Página no encontrada"
        descripcion="La ruta solicitada no existe dentro del Catálogo de Videojuegos."
        privado
      />

      <main className="contenedor not-found-page">
        <section className="not-found-card" aria-labelledby="not-found-title">
          <p className="error-code" aria-hidden="true">
            404
          </p>
          <h1 id="not-found-title">Página no encontrada</h1>
          <p>
            La dirección a la que intentas acceder no existe o fue movida.
          </p>
          <Link to="/" className="btn-primary">
            Volver al inicio
          </Link>
        </section>
      </main>
    </>
  );
}