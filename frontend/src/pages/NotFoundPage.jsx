import { Link } from 'react-router-dom';
import { usePageTitle } from '../hooks/usePageTitle.js';

export function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <main className="full-page">
      <h1>Page not found</h1>
      <Link to="/dashboard" className="btn btn-primary">Go to dashboard</Link>
    </main>
  );
}
