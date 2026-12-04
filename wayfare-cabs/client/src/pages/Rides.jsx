import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, inr, fmtDate, fmtTime } from '../api';

export default function Rides() {
  const [rides, setRides] = useState(null);
  useEffect(() => { api('/rides').then((d) => setRides(d.rides)).catch(() => setRides([])); }, []);

  return (
    <>
      <div className="page-head"><div className="wrap"><h1>My rides</h1><p>Your booking history and active rides.</p></div></div>
      <div className="wrap section" style={{ paddingTop: 24 }}>
        {!rides && <div className="loading">Loading rides…</div>}
        {rides && rides.length === 0 && (
          <div className="empty"><h3>No rides yet</h3><p>Book your first ride from the home page.</p><Link className="btn btn-primary" to="/">Book a ride</Link></div>
        )}
        {rides && rides.map((r) => (
          <Link to={`/rides/${r.id}`} key={r.id} className="card" style={{ textDecoration: 'none' }}>
            <div className="ride-card">
              <div className="loc">
                <strong>📍 {r.pickup_name}</strong>
                <span>→ {r.drop_name}</span>
                <span style={{ marginTop: 4 }}>{r.driver_name} · {r.vehicle} · {r.plate}</span>
              </div>
              <div className="meta">
                <strong>{inr(r.total)}</strong>
                <span>{fmtDate(r.created_at)} {fmtTime(r.created_at)}</span>
                <span className={`status ${r.status}`} style={{ marginTop: 6 }}>{r.status}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
