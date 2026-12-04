import { useEffect, useState } from 'react';
import { api, fmtDate } from '../../api';
export default function AdminChildren() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api('/admin/children').then(d=>setRows(d.children)); }, []);
  return <><div className="admin-top"><div><h1>Children</h1></div></div>
    <div className="card">{!rows?<div className="loading">Loading…</div>:
      <div style={{overflowX:'auto'}}><table className="data">
        <thead><tr><th>Name</th><th>Program</th><th>DOB</th><th>Parent</th><th>Phone</th></tr></thead>
        <tbody>{rows.map(c=><tr key={c.id}><td>{c.name}</td><td style={{textTransform:'capitalize'}}>{c.program}</td><td>{fmtDate(c.dob)}</td><td>{c.parent_name}</td><td>{c.parent_phone}</td></tr>)}</tbody></table></div>}
    </div></>;
}
