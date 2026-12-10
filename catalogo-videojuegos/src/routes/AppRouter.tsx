import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminCatalogPage from '../pages/AdminCatalogPage';
import GuestCatalogPage from '../pages/GuestCatalogPage';
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import NotFoundPage from '../pages/NotFoundPage';
import PlatformsPage from '../pages/PlatformsPage';

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/plataformas" element={<PlatformsPage />} />
      <Route path="/login" element={<LoginPage />} />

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