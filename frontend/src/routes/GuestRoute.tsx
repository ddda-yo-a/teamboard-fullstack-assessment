import { Navigate, Outlet } from 'react-router-dom';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../features/auth/useAuth';

export function GuestRoute(): React.JSX.Element {
  const auth = useAuth();

  if (auth.isLoading) {
    return <Spinner label="Checking session" />;
  }

  if (auth.isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
