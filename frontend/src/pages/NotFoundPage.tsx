import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui/EmptyState';

export function NotFoundPage(): React.JSX.Element {
  return (
    <main className="auth-page">
      <EmptyState
        title="Page not found"
        description="The page you requested does not exist."
        action={<Link className="button button--primary" to="/dashboard">Go to dashboard</Link>}
      />
    </main>
  );
}
