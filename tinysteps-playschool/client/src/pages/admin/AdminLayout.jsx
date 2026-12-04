import { NavLink, Outlet, Link } from 'react-router-dom';
import { LayoutDashboard, Users, GraduationCap, Baby, MessageSquare, ArrowLeft } from 'lucide-react';
import { useStore } from '../../context/Store.jsx';
export default function AdminLayout() {
  const { user } = useStore();
  return <div className="admin"><aside className="admin-side">
    <Link to="/admin" className="brand">🌱 TinySteps <span style={{fontSize:11,color:'var(--slate-300)',marginLeft:4}}>Admin</span></Link>
    <nav>
      {user.role==='admin'&&<NavLink end to="/admin"><LayoutDashboard size={15}/> Overview</NavLink>}
      <NavLink to="/admin/enquiries"><MessageSquare size={15}/> Enquiries</NavLink>
      {user.role==='admin'&&<NavLink to="/admin/children"><Baby size={15}/> Children</NavLink>}
      {user.role==='admin'&&<NavLink to="/admin/users"><Users size={15}/> Users</NavLink>}
      {user.role==='admin'&&<NavLink to="/admin/teachers"><GraduationCap size={15}/> Teachers</NavLink>}
    </nav>
    <Link className="back" to="/"><ArrowLeft size={13} style={{verticalAlign:-2}}/> Back to portal</Link>
  </aside><main className="admin-main"><Outlet/></main></div>;
}
