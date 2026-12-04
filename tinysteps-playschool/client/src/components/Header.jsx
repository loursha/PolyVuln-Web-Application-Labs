import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { User, ChevronDown, LogOut } from 'lucide-react';
import { useStore } from '../context/Store.jsx';
export default function Header() {
  const { user, logout } = useStore();
  const [open, setOpen] = useState(false);
  const nav = useNavigate(); const loc = useLocation(); const ref = useRef();
  useEffect(() => { setOpen(false); }, [loc]);
  useEffect(() => { const h = e => ref.current && !ref.current.contains(e.target) && setOpen(false); document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h); }, []);
  return <header className="hdr"><div className="wrap">
    <Link to="/" className="brand"><span className="emoji">🌱</span> TinySteps</Link>
    <nav>
      <NavLink to="/">Home</NavLink>
      {user && <NavLink to="/dashboard">Dashboard</NavLink>}
      <NavLink to="/gallery">Gallery</NavLink>
      <NavLink to="/help">Help</NavLink>
      {user && ['admin','staff'].includes(user.role) && <NavLink to="/admin">Admin</NavLink>}
    </nav>
    {user ? <div className="menu-wrap" ref={ref}><button className="user-btn" onClick={()=>setOpen(o=>!o)}><User size={15}/>{user.full_name.split(' ')[0]}<ChevronDown size={13}/></button>
      {open && <div className="menu-drop"><div style={{padding:'6px 10px',fontSize:12,color:'var(--slate-500)'}}>{user.email}</div><hr/><Link to="/account">Account</Link><Link to="/dashboard">Dashboard</Link><hr/><button onClick={async()=>{await logout();nav('/');}}><LogOut size={13} style={{verticalAlign:-2}}/> Sign out</button></div>}
    </div> : <Link className="btn btn-ghost btn-sm" to="/login" style={{color:'#fff',borderColor:'rgba(255,255,255,.3)'}}>Sign in</Link>}
  </div></header>;
}
