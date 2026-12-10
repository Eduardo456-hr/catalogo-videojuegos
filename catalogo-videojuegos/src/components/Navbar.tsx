import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="navbar">
      <div className="contenedor navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-title">GameVault</span>
          <small className="brand-sub">Catálogo de Videojuegos</small>
        </Link>

        <button
          type="button"
          className="hamburger-btn"
          aria-label={menuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
          aria-expanded={menuOpen}
          aria-controls="main-nav-menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="hamburger-line" aria-hidden="true" />
          <span className="hamburger-line" aria-hidden="true" />
          <span className="hamburger-line" aria-hidden="true" />
        </button>

        <nav
          id="main-nav-menu"
          aria-label="Navegación principal"
          className={`nav-links ${menuOpen ? 'is-open' : ''}`}
        >
          <Link to="/">Inicio</Link>
          <Link to="/plataformas">Plataformas</Link>

          {!isAuthenticated || !user ? (
            <Link to="/login" className="btn-nav">
              Iniciar Sesión
            </Link>
          ) : (
            <>
              {user.rol === 'admin' ? (
                <Link to="/admin">Gestionar Catálogo</Link>
              ) : (
                <Link to="/invitado">Explorar Catálogo</Link>
              )}
              <span className="role-badge">{user.usuario}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-logout"
              >
                Salir
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}