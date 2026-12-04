import { useEffect, useState } from 'react';
import { api, fmtDate } from '../../api';
export default function AdminEnquiries() {
  const [enqs, setEnqs] = useState(null);
  useEffect(() => { api('/admin/enquiries').then(d=>setEnqs(d.enquiries)); }, []);
  return <><div className="admin-top"><div><h1>Enquiries</h1><p>Admission enquiries from the website.</p></div></div>
    <div className="card">{!enqs?<div className="loading">Loading…</div>:
      <div style={{overflowX:'auto'}}><table className="data">
        <thead><tr><th>Parent</th><th>Email</th><th>Phone</th><th>Child</th><th>Age</th><th>Message</th><th>Status</th><th>Date</th></tr></thead>
        <tbody>{enqs.map(e=><tr key={e.id}><td>{e.parent_name}</td><td>{e.email}</td><td>{e.phone}</td><td>{e.child_name}</td><td>{e.child_age}</td>
          <td style={{maxWidth:200,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{e.message}</td>
          <td><span className={`status ${e.status}`}>{e.status}</span></td><td>{fmtDate(e.created_at)}</td></tr>)}</tbody></table></div>}
    </div></>;
}
