import { NavLink, Outlet, Link } from 'react-router-dom';
import { LayoutDashboard, Car, Users, Tag, ArrowLeft } from 'lucide-react';
import { useStore } from '../../context/Store.jsx';

export default function AdminLayout() {
  const { user } = useStore();
  return (
    <div className="admin">
      <aside className="admin-side">
        <Link to="/admin" className="brand" style={{ color: '#fff', fontSize: 18 }}>Way<em style={{ color: 'var(--amber-400)' }}>fare</em> <span style={{ fontSize: 12, color: 'var(--slate-300)', marginLeft: 4 }}>Admin</span></Link>
        <nav>
          {user.role === 'admin' && <NavLink end to="/admin"><LayoutDashboard size={16} /> Overview</NavLink>}
          <NavLink to="/admin/rides"><Car size={16} /> Rides</NavLink>
          <NavLink to="/admin/drivers"><Users size={16} /> Drivers</NavLink>
          {user.role === 'admin' && <NavLink to="/admin/users"><Users size={16} /> Users</NavLink>}
          {user.role === 'admin' && <NavLink to="/admin/promos"><Tag size={16} /> Promos</NavLink>}
        </nav>
        <Link className="back" to="/"><ArrowLeft size={14} style={{ verticalAlign: -2 }} /> Back to app</Link>
      </aside>
      <main className="admin-main"><Outlet /></main>
    </div>
  );
}
