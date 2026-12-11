import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import { useAuth } from '../context/AuthContext';
import AdminCatalogPage from '../pages/AdminCatalogPage';
import GameDetailPage from '../pages/GameDetailPage';
import GuestCatalogPage from '../pages/GuestCatalogPage';
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import NotFoundPage from '../pages/NotFoundPage';
import PlatformsPage from '../pages/PlatformsPage';
import WishlistPage from '../pages/WishlistPage';

function WishlistAccessGuard() {
  const { user, checkingSession } = useAuth();

  if (checkingSession) {
    return (
      <main className="contenedor bloque">
        <p role="status">Verificando sesión...</p>
      </main>
    );
  }

  if (user?.rol === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  return <WishlistPage />;
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/plataformas" element={<PlatformsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/juego/:id" element={<GameDetailPage />} />
      <Route path="/deseados" element={<WishlistAccessGuard />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminCatalogPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/invitado"
        element={
          <ProtectedRoute allowedRoles={['invitado']}>
            <GuestCatalogPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}