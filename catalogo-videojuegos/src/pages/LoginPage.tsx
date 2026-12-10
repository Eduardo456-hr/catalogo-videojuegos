import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Metadatos from '../components/Metadatos';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [usuario, setUsuario] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (isAuthenticated && user) {
      const target = user.rol === 'admin' ? '/admin' : '/invitado';
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanUser = usuario.trim();
    if (!cleanUser) {
      setErrorMsg('El campo usuario es obligatorio.');
      return;
    }
    if (cleanUser.length < 3) {
      setErrorMsg('El usuario debe tener al menos 3 caracteres.');
      return;
    }
    if (!password) {
      setErrorMsg('La contraseña es obligatoria.');
      return;
    }
    if (password.length < 4) {
      setErrorMsg('La contraseña debe tener al menos 4 caracteres.');
      return;
    }

    try {
      setSubmitting(true);
      const loggedUser = await login(cleanUser, password);
      const target = loggedUser.rol === 'admin' ? '/admin' : '/invitado';
      navigate(target, { replace: true });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error al intentar iniciar sesión.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Metadatos
        titulo="Iniciar Sesión"
        descripcion="Accede a tu cuenta de GameVault para explorar o administrar el catálogo de videojuegos."
        privado
      />

      <main className="contenedor auth-page">
        <section className="auth-card" aria-labelledby="login-title">
          <Link to="/" className="back-link">
            ← Volver al inicio
          </Link>

          <h1 id="login-title">Iniciar Sesión</h1>
          <p className="auth-subtitle">
            Ingresa tus credenciales para acceder a GameVault.
          </p>

          {errorMsg && (
            <p className="alert-error" role="alert">
              {errorMsg}
            </p>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-field">
              <label htmlFor="usuario">Usuario</label>
              <input
                id="usuario"
                name="usuario"
                type="text"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                placeholder="Ingresa tu usuario"
                autoComplete="username"
              />
            </div>

            <div className="form-field">
              <label htmlFor="password">Contraseña</label>
              <input
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="btn-primary full-width"
              disabled={submitting}
            >
              {submitting ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>
        </section>
      </main>
    </>
  );
}