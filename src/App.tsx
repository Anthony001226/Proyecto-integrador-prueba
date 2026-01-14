/**
 * @fileoverview Componente principal de la aplicación EventSpace
 * @description Configuración de rutas y layout principal
 * 
 * @iso25010
 * - Usabilidad: Navegación clara y estructura lógica
 * - Seguridad: Rutas protegidas por rol
 * - Mantenibilidad: Rutas centralizadas y organizadas
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, ProtectedRoute, useAuth } from './context/AuthContext';
import { Navbar } from './components/organisms/Navbar';
import { Footer } from './components/organisms/Footer';

// ==================== PÁGINAS ====================
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { HomePage } from './pages/client/HomePage';
import { VenueDetailPage } from './pages/client/VenueDetailPage';
import { DashboardPro } from './pages/provider/DashboardPro';
import { AdminPanel } from './pages/admin/AdminPanel';
import { HelpCenterPage } from './pages/shared/HelpCenterPage';

// ==================== LAYOUT ====================

/**
 * Layout principal con Navbar y Footer
 */
const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen bg-bg-primary flex flex-col">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>
);

/**
 * Layout para páginas de autenticación (sin navbar/footer)
 */
const AuthLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen bg-bg-primary">{children}</div>
);

/**
 * Layout para admin (sin footer)
 */
const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen bg-black flex flex-col">
    <Navbar />
    <main className="flex-1">{children}</main>
  </div>
);

// ==================== RUTAS ====================

/**
 * Componente de rutas con lógica de redirección basada en rol
 */
const AppRoutes: React.FC = () => {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-neon border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Redirigir según rol después de login
  const getHomeForRole = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'PROVEEDOR':
        return '/proveedor';
      case 'ADMIN':
        return '/admin-panel';
      default:
        return '/';
    }
  };

  return (
    <Routes>
      {/* Rutas públicas */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to={getHomeForRole()} replace />
          ) : (
            <AuthLayout>
              <LoginPage />
            </AuthLayout>
          )
        }
      />
      <Route
        path="/registro"
        element={
          isAuthenticated ? (
            <Navigate to={getHomeForRole()} replace />
          ) : (
            <AuthLayout>
              <RegisterPage />
            </AuthLayout>
          )
        }
      />

      {/* Home - accesible para todos */}
      <Route
        path="/"
        element={
          <MainLayout>
            <HomePage />
          </MainLayout>
        }
      />

      {/* Detalle de local - público */}
      <Route
        path="/local/:id"
        element={
          <MainLayout>
            <VenueDetailPage />
          </MainLayout>
        }
      />

      {/* Búsqueda - público */}
      <Route
        path="/buscar"
        element={
          <MainLayout>
            <HomePage />
          </MainLayout>
        }
      />

      {/* Ayuda - público */}
      <Route
        path="/ayuda"
        element={
          <MainLayout>
            <HelpCenterPage />
          </MainLayout>
        }
      />

      {/* ==================== RUTAS PROTEGIDAS - PROVEEDOR ==================== */}
      <Route
        path="/proveedor"
        element={
          <ProtectedRoute allowedRoles={['PROVEEDOR']}>
            <MainLayout>
              <DashboardPro />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/proveedor/*"
        element={
          <ProtectedRoute allowedRoles={['PROVEEDOR']}>
            <MainLayout>
              <DashboardPro />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* ==================== RUTAS PROTEGIDAS - ADMIN ==================== */}
      <Route
        path="/admin-panel"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminLayout>
              <AdminPanel />
            </AdminLayout>
          </ProtectedRoute>
        }
      />

      {/* 404 - Redirigir a home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

// ==================== APP ====================

/**
 * Componente raíz de la aplicación
 */
const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
