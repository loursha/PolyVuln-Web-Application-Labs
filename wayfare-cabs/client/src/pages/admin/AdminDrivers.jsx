import { useEffect, useState } from 'react';
import { api } from '../../api';

export default function AdminDrivers() {
  const [drivers, setDrivers] = useState(null);
  useEffect(() => { api('/admin/drivers').then((d) => setDrivers(d.drivers)).catch(() => setDrivers([])); }, []);
  return (
    <>
      <div className="admin-top"><div><h1>Drivers</h1><p>All registered drivers and their status.</p></div></div>
      <div className="card">
        {!drivers ? <div className="loading">Loading…</div> : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data">
              <thead><tr><th>Photo</th><th>Name</th><th>Phone</th><th>Vehicle</th><th>Plate</th><th>Rating</th><th>Status</th></tr></thead>
              <tbody>
                {drivers.map((d) => (
                  <tr key={d.id}>
                    <td><img src={`/static/drivers/${d.photo}`} alt="" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} /></td>
                    <td>{d.name}</td><td>{d.phone}</td><td>{d.vehicle}</td><td>{d.plate}</td>
                    <td>{d.rating}</td><td style={{textTransform:'capitalize'}}>{d.status}</td>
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
