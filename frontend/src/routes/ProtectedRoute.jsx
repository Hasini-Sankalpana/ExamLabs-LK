import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../lib/roles';
import Loader from '../components/Loader/Loader';

function AskToSignIn({ from }) {
  const { openLogin } = useAuth();
  useEffect(() => openLogin(from), [openLogin, from]);
  return <Navigate to="/" replace />;
}

/**
 * Guards a group of routes.
 *   <ProtectedRoute />             any signed-in user
 *   <ProtectedRoute role="admin" /> admins only (others go to their own home)
 */
export default function ProtectedRoute({ role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loader fullPage />;
  if (!user) return <AskToSignIn from={location.pathname} />;
  if (role && user.role !== role) return <Navigate to={homeFor(user)} replace />;
  return <Outlet />;
}
