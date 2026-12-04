import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { User, ChevronDown, LogOut } from 'lucide-react';
import { useStore } from '../context/Store.jsx';

export default function Header() {
  const { user, logout } = useStore();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const loc = useLocation();
  const ref = useRef();

  useEffect(() => { setOpen(false); }, [loc]);
  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  return (
    <header className="hdr">
      <div className="wrap">
        <Link to="/" className="brand">
          <svg viewBox="0 0 64 64" width="36" height="36"><rect width="64" height="64" rx="14" fill="currentColor" opacity=".2"/><path d="M18 44h28M22 44v-6a10 10 0 0 1 10-10 10 10 0 0 1 10 10v6M26 28l-2-8h16l-2 8M28 44v4h-4v-4M36 44v4h4v-4" stroke="#FBBF24" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Way<em>fare</em>
        </Link>
        <nav>
          <NavLink to="/">Home</NavLink>
          {user && <NavLink to="/rides">My rides</NavLink>}
          <NavLink to="/help">Help</NavLink>
          {user && ['admin', 'staff'].includes(user.role) && <NavLink to="/admin">Dashboard</NavLink>}
        </nav>
        {user ? (
          <div className="menu-wrap" ref={ref}>
            <button className="user-btn" onClick={() => setOpen((o) => !o)}>
              <User size={16} /> {user.full_name.split(' ')[0]} <ChevronDown size={14} />
            </button>
            {open && (
              <div className="menu-drop">
                <div style={{ padding: '6px 10px', fontSize: 13, color: 'var(--slate-500)' }}>{user.email}</div>
                <hr />
                <Link to="/account">Account settings</Link>
                <Link to="/rides">My rides</Link>
                {['admin', 'staff'].includes(user.role) && <Link to="/admin">Admin panel</Link>}
                <hr />
                <button onClick={async () => { await logout(); nav('/'); }}>
                  <LogOut size={14} style={{ verticalAlign: -2 }} /> Sign out
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link className="btn btn-primary btn-sm" to="/login">Sign in</Link>
        )}
      </div>
    </header>
  );
}
