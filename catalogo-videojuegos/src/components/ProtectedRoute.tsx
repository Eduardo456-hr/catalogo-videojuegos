import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { RolUsuario } from '../types/auth';
import type { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: RolUsuario[];
}

export default function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { isAuthenticated, user, checkingSession } = useAuth();

  if (checkingSession) {
    return (
      <main className="contenedor bloque">
        <p role="status">Verificando sesión...</p>
      </main>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.rol)) {
    const destinoPorRol = user.rol === 'admin' ? '/admin' : '/invitado';
    return <Navigate to={destinoPorRol} replace />;
  }

  return <>{children}</>;
}
