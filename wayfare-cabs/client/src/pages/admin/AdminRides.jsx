import { useEffect, useState } from 'react';
import { api, inr, fmtDate } from '../../api';

export default function AdminRides() {
  const [rides, setRides] = useState(null);
  useEffect(() => { api('/admin/rides').then((d) => setRides(d.rides)).catch(() => setRides([])); }, []);
  return (
    <>
      <div className="admin-top"><div><h1>All rides</h1><p>Every booking on the platform.</p></div></div>
      <div className="card">
        {!rides ? <div className="loading">Loading…</div> : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data">
              <thead><tr><th>ID</th><th>Rider</th><th>Driver</th><th>Pickup</th><th>Drop</th><th>Category</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {rides.map((r) => (
                  <tr key={r.id}>
                    <td>#{r.id}</td><td>{r.rider}<br/><small style={{color:'var(--slate-500)'}}>{r.rider_phone}</small></td>
                    <td>{r.driver_name || '—'}</td><td>{r.pickup_name}</td><td>{r.drop_name}</td>
                    <td style={{textTransform:'capitalize'}}>{r.category}</td><td>{inr(r.total)}</td>
                    <td style={{textTransform:'uppercase',fontSize:12}}>{r.payment_method}</td>
                    <td><span className={`status ${r.status}`}>{r.status}</span></td>
                    <td>{fmtDate(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
