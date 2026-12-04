import { Navigate, useLocation } from 'react-router-dom';
import { useStore } from '../context/Store.jsx';

export default function RequireAuth({ children, roles }) {
  const { user, ready } = useStore();
  const loc = useLocation();
  if (!ready) return <div className="loading">Loading…</div>;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}
