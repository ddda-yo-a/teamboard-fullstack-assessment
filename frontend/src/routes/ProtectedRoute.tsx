import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../features/auth/useAuth';

export function ProtectedRoute(): React.JSX.Element {
  const auth = useAuth();
  const location = useLocation();

  if (auth.isLoading) {
    return <Spinner label="Checking session" />;
  }

  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
