import { useEffect, useState } from 'react';
import { api, fmtDate } from '../../api';
export default function AdminUsers() {
  const [users, setUsers] = useState(null);
  useEffect(() => { api('/admin/users').then(d=>setUsers(d.users)); }, []);
  return <><div className="admin-top"><div><h1>Users</h1></div></div>
    <div className="card">{!users?<div className="loading">Loading…</div>:
      <div style={{overflowX:'auto'}}><table className="data">
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th></tr></thead>
        <tbody>{users.map(u=><tr key={u.id}><td>{u.full_name}</td><td>{u.email}</td><td>{u.phone}</td><td style={{textTransform:'capitalize'}}>{u.role}</td><td>{fmtDate(u.created_at)}</td></tr>)}</tbody></table></div>}
    </div></>;
}
