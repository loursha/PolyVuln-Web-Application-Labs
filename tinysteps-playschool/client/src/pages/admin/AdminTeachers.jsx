import { useEffect, useState } from 'react';
import { api } from '../../api';
export default function AdminTeachers() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api('/admin/teachers').then(d=>setRows(d.teachers)); }, []);
  return <><div className="admin-top"><div><h1>Teachers</h1></div></div>
    <div className="card">{!rows?<div className="loading">Loading…</div>:
      <div style={{overflowX:'auto'}}><table className="data">
        <thead><tr><th>Name</th><th>Qualification</th><th>Subject</th><th>Phone</th></tr></thead>
        <tbody>{rows.map(t=><tr key={t.id}><td>{t.name}</td><td>{t.qualification}</td><td>{t.subject}</td><td>{t.phone}</td></tr>)}</tbody></table></div>}
    </div></>;
}
