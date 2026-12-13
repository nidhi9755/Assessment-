import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function ProtectedRoute({ adminOnly = false }) {
  const { token, user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="page-loader">Preparing your experience…</div>;
  if (!token || !user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />;
  return <Outlet />;
}
