import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Brand } from './Brand.jsx';
import { Icon } from './Icon.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';

export function AppLayout() {
  const { user, logout } = useAuth();
  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <Link to="/dashboard" className="brand-link"><Brand /></Link>
          <div className="topbar-actions">
            <span className="topbar-user" title={user.email}>{user.name}</span>
            <ThemeToggle />
            <button type="button" className="btn btn-quiet" onClick={logout}>
              <Icon name="logout" size={16} /> Log out
            </button>
          </div>
        </div>
      </header>
      <main className="container page"><Outlet /></main>
    </>
  );
}
