import { LogOut } from 'lucide-react';
import { ReactNode } from 'react';
import { Button } from '../ui/Button';
import { useAuth } from '../../features/auth/useAuth';

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps): React.JSX.Element {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="app-header">
        <a className="brand" href="/dashboard">
          TeamBoard
        </a>
        <div className="header-actions">
          <span className="user-name">{user?.name}</span>
          <Button icon={<LogOut size={17} />} onClick={logout} variant="secondary">
            Logout
          </Button>
        </div>
      </header>
      <main className="page">{children}</main>
    </div>
  );
}
