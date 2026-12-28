import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/** Shows the page only when signed in; otherwise remembers it and asks for a login. */
export function ProtectedRoute() {
  const { status, retry } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <p className="full-page" role="status">Loading your workspace…</p>;
  if (status === 'unreachable') {
    return (
      <div className="full-page">
        <p>Cannot reach the server right now.</p>
        <button type="button" className="btn btn-primary" onClick={retry}>Try again</button>
      </div>
    );
  }
  // After a deliberate logout the next user should start at the dashboard, not at this page.
  if (status === 'signed-out') return <Navigate to="/login" replace />;
  if (status === 'guest') return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

/** Keeps signed-in users away from the login and registration pages. */
export function GuestRoute() {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'authenticated') return <Navigate to={location.state?.from ?? '/dashboard'} replace />;
  return <Outlet />;
}
