import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PermitProvider } from './context/PermitContext';

// Pages
import RoleSelectionPage from './pages/RoleSelectionPage';
import UploadPage from './pages/UploadPage';
import MapPage from './pages/MapPage';
import PinWorkflowPage from './pages/PinWorkflowPage';
import PinDetailPage from './pages/PinDetailPage';
import PermitDetailPage from './pages/PermitDetailPage';
import SimopsMatrixPage from './pages/SimopsMatrixPage';
import SimopsWorkflowPage from './pages/SimopsWorkflowPage';
import SimopsMeasuresPage from './pages/SimopsMeasuresPage';
import QuickCheckPage from './pages/QuickCheckPage';
import UserDashboard from './pages/UserDashboard';
import SupervisorDashboard from './pages/SupervisorDashboard';
import SupervisorMapOverview from './pages/SupervisorMapOverview';
import AreaOwnerDashboard from './pages/AreaOwnerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminMatrixPage from './pages/AdminMatrixPage';
import LoadingScreen from './components/shared/LoadingScreen';
import './App.css';

function RoleGuard({ children, allowedRoles }) {
  const { userRole, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!userRole) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function AppRoutes() {
  const { userRole, loading } = useAuth();
  if (loading) return <LoadingScreen />;

  return (
    <Routes>
      {/* Role Selection (Landing) */}
      <Route path="/" element={
        userRole ? (
          <Navigate to={
            userRole === 'admin' ? '/admin' :
            userRole === 'area_owner' ? '/area-owner/dashboard' :
            '/supervisor/dashboard'
          } replace />
        ) : (
          <RoleSelectionPage />
        )
      } />

      {/* === Supervisor Routes === */}
      <Route path="/supervisor/dashboard" element={
        <RoleGuard allowedRoles={['supervisor', 'admin']}>
          <SupervisorDashboard />
        </RoleGuard>
      } />
      <Route path="/supervisor/upload" element={
        <RoleGuard allowedRoles={['supervisor', 'admin']}>
          <UploadPage />
        </RoleGuard>
      } />
      <Route path="/supervisor/pin-workflow" element={
        <RoleGuard allowedRoles={['supervisor', 'admin']}>
          <PinWorkflowPage />
        </RoleGuard>
      } />
      <Route path="/supervisor/pin-detail/:permitId" element={
        <RoleGuard allowedRoles={['supervisor', 'admin']}>
          <PinDetailPage />
        </RoleGuard>
      } />
      <Route path="/supervisor/map/:areaId?" element={
        <RoleGuard allowedRoles={['supervisor', 'admin']}>
          <SupervisorMapOverview />
        </RoleGuard>
      } />
      <Route path="/supervisor/permit/:permitId" element={
        <RoleGuard allowedRoles={['supervisor', 'admin']}>
          <PermitDetailPage />
        </RoleGuard>
      } />
      <Route path="/supervisor/simops-matrix" element={
        <RoleGuard allowedRoles={['supervisor', 'admin']}>
          <SimopsMatrixPage />
        </RoleGuard>
      } />
      <Route path="/supervisor/workflow" element={
        <RoleGuard allowedRoles={['supervisor', 'admin']}>
          <SimopsWorkflowPage />
        </RoleGuard>
      } />
      <Route path="/supervisor/simops-measures" element={
        <RoleGuard allowedRoles={['supervisor', 'admin']}>
          <SimopsMeasuresPage />
        </RoleGuard>
      } />
      <Route path="/supervisor/quick-check" element={
        <RoleGuard allowedRoles={['supervisor', 'admin']}>
          <QuickCheckPage />
        </RoleGuard>
      } />
      <Route path="/supervisor/dashboard" element={
        <RoleGuard allowedRoles={['supervisor', 'admin']}>
          <UserDashboard />
        </RoleGuard>
      } />

      {/* === Area Owner Routes === */}
      <Route path="/area-owner/dashboard" element={
        <RoleGuard allowedRoles={['area_owner']}>
          <AreaOwnerDashboard />
        </RoleGuard>
      } />
      <Route path="/area-owner/permit/:permitId" element={
        <RoleGuard allowedRoles={['area_owner']}>
          <PermitDetailPage />
        </RoleGuard>
      } />
      <Route path="/area-owner/simops-matrix" element={
        <RoleGuard allowedRoles={['area_owner']}>
          <SimopsMatrixPage />
        </RoleGuard>
      } />
      <Route path="/area-owner/workflow" element={
        <RoleGuard allowedRoles={['area_owner']}>
          <SimopsWorkflowPage />
        </RoleGuard>
      } />
      <Route path="/area-owner/simops-measures" element={
        <RoleGuard allowedRoles={['area_owner']}>
          <SimopsMeasuresPage />
        </RoleGuard>
      } />
      <Route path="/area-owner/quick-check" element={
        <RoleGuard allowedRoles={['area_owner']}>
          <QuickCheckPage />
        </RoleGuard>
      } />

      {/* === Admin Routes === */}
      <Route path="/admin" element={
        <RoleGuard allowedRoles={['admin']}>
          <AdminDashboard />
        </RoleGuard>
      } />
      <Route path="/admin/users" element={
        <RoleGuard allowedRoles={['admin']}>
          <AdminUsersPage />
        </RoleGuard>
      } />
      <Route path="/admin/matrix" element={
        <RoleGuard allowedRoles={['admin']}>
          <AdminMatrixPage />
        </RoleGuard>
      } />
      <Route path="/admin/permit/:permitId" element={
        <RoleGuard allowedRoles={['admin']}>
          <PermitDetailPage adminMode />
        </RoleGuard>
      } />
      <Route path="/admin/map/:areaId?" element={
        <RoleGuard allowedRoles={['admin']}>
          <SupervisorMapOverview adminMode />
        </RoleGuard>
      } />
      <Route path="/admin/simops-matrix" element={
        <RoleGuard allowedRoles={['admin']}>
          <SimopsMatrixPage />
        </RoleGuard>
      } />
      <Route path="/admin/workflow" element={
        <RoleGuard allowedRoles={['admin']}>
          <SimopsWorkflowPage />
        </RoleGuard>
      } />
      <Route path="/admin/simops-measures" element={
        <RoleGuard allowedRoles={['admin']}>
          <SimopsMeasuresPage />
        </RoleGuard>
      } />

      {/* Map detailed view route for all authorized roles */}
      <Route path="/map/:areaId?" element={
        <RoleGuard allowedRoles={['supervisor', 'area_owner', 'admin']}>
          <MapPage />
        </RoleGuard>
      } />

      {/* Legacy routes — redirect */}
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route path="/dashboard" element={<Navigate to="/" replace />} />
      <Route path="/upload" element={<Navigate to="/supervisor/upload" replace />} />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <PermitProvider>
          <AppRoutes />
        </PermitProvider>
      </AuthProvider>
    </HashRouter>
  );
}
