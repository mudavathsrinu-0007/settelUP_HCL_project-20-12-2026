import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';
import Loader from '../components/common/Loader';
import { useAuth } from '../hooks/useAuth';

// Route-level lazy loading for authenticated pages (Login & Register stay eager)
const DashboardPage = lazy(() => import('../pages/DashboardPage'));
const GroupsPage = lazy(() => import('../pages/GroupsPage'));
const CreateGroupPage = lazy(() => import('../pages/CreateGroupPage'));
const GroupDetailsPage = lazy(() => import('../pages/GroupDetailsPage'));
const AddExpensePage = lazy(() => import('../pages/AddExpensePage'));
const SettlementsPage = lazy(() => import('../pages/SettlementsPage'));
const MembersPage = lazy(() => import('../pages/MembersPage'));
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));

export default function AppRoutes() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <Loader message="Initializing application..." />;
  }

  return (
    <Suspense fallback={<Loader message="Loading view..." />}>
      <Routes>
        <Route
          path="/"
          element={
            <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />
          }
        />

        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <LoginPage />
            )
          }
        />

        <Route
          path="/register"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <RegisterPage />
            )
          }
        />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/groups" element={<GroupsPage />} />
            <Route path="/groups/new" element={<CreateGroupPage />} />
            <Route path="/members" element={<MembersPage />} />
            <Route path="/groups/:groupId" element={<GroupDetailsPage />} />
            <Route
              path="/groups/:groupId/expenses/new"
              element={<AddExpensePage />}
            />
            <Route
              path="/groups/:groupId/settlements"
              element={<SettlementsPage />}
            />

            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
