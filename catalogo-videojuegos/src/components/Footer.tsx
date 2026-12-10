import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="contenedor footer-inner">
        <div>
          <strong>GameVault · Catálogo de Videojuegos</strong>
          <p>Tecnologías Web II (SIS-215) · React, TypeScript y API REST con JWT</p>
        </div>
        <nav aria-label="Enlaces del pie de página" className="footer-links">
          <Link to="/">Inicio</Link>
          <Link to="/login">Acceso</Link>
        </nav>
      </div>
    </footer>
  );
}