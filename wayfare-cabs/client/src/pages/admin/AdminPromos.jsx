import { useEffect, useState } from 'react';
import { api, fmtDate } from '../../api';

export default function AdminPromos() {
  const [promos, setPromos] = useState(null);
  useEffect(() => { api('/admin/promos').then((d) => setPromos(d.promos)).catch(() => setPromos([])); }, []);
  return (
    <>
      <div className="admin-top"><div><h1>Promo codes</h1><p>Active and expired promotional codes.</p></div></div>
      <div className="card">
        {!promos ? <div className="loading">Loading…</div> : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data">
              <thead><tr><th>Code</th><th>Description</th><th>Discount</th><th>Max off</th><th>Active</th><th>Expires</th></tr></thead>
              <tbody>
                {promos.map((p) => (
                  <tr key={p.id}><td><strong>{p.code}</strong></td><td>{p.description}</td><td>{p.percent_off}%</td><td>₹{p.max_off}</td><td>{p.active ? '✓' : '✗'}</td><td>{fmtDate(p.expires_at)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
