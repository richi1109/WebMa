import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './components/Login';

// Páginas
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import TimeRecords from './pages/TimeRecords';
import Reports from './pages/Reports';
import TimeTracking from './pages/TimeTracking';
import MyHistory from './pages/MyHistory';
import Unauthorized from './pages/Unauthorized';

// Componente para rutas públicas
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }
  
  return user ? <Navigate to="/dashboard" replace /> : children;
};

// Componente principal de rutas
const AppRoutes = () => {
  const { user, isAdmin } = useAuth();

  return (
    <Router>
      <Routes>
        {/* Rutas públicas */}
        <Route 
          path="/login" 
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } 
        />
        
        {/* Rutas protegidas */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } 
        />

        {/* Rutas de administrador */}
        <Route 
          path="/employees" 
          element={
            <ProtectedRoute requireAdmin>
              <Layout>
                <Employees />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/time-records" 
          element={
            <ProtectedRoute requireAdmin>
              <Layout>
                <TimeRecords />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/reports" 
          element={
            <ProtectedRoute requireAdmin>
              <Layout>
                <Reports />
              </Layout>
            </ProtectedRoute>
          } 
        />

        {/* Rutas de empleadas */}
        <Route 
          path="/time-tracking" 
          element={
            <ProtectedRoute requireEmployee>
              <Layout>
                <TimeTracking />
              </Layout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/my-history" 
          element={
            <ProtectedRoute requireEmployee>
              <Layout>
                <MyHistory />
              </Layout>
            </ProtectedRoute>
          } 
        />

        {/* Ruta de no autorizado */}
        <Route path="/unauthorized" element={<Unauthorized />} />
        
        {/* Ruta por defecto */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        
        {/* Ruta 404 */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
};

// Componente principal
const App = () => {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
};

export default App;
