import { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { IndianRupee, Car, Users, UserCheck } from 'lucide-react';
import { api, inr, fmtDate } from '../../api';
import { useStore } from '../../context/Store.jsx';

const PIE_COLORS = ['#f59e0b', '#0f172a', '#059669', '#e11d48'];

export default function Dashboard() {
  const { user } = useStore();
  const [d, setD] = useState(null);
  useEffect(() => { api('/admin/stats').then(setD).catch(() => {}); }, []);
  if (!d) return <div className="loading">Loading…</div>;

  return (
    <>
      <div className="admin-top"><div><h1>Welcome, {user.full_name.split(' ')[0]}</h1><p>Operations overview</p></div></div>
      <div className="kpis">
        <div className="kpi"><span><IndianRupee size={14} /> Revenue</span><strong>{inr(d.totals.revenue)}</strong></div>
        <div className="kpi"><span><Car size={14} /> Rides</span><strong>{d.totals.rides}</strong></div>
        <div className="kpi"><span><Users size={14} /> Riders</span><strong>{d.totals.riders}</strong></div>
        <div className="kpi"><span><UserCheck size={14} /> Drivers</span><strong>{d.totals.drivers}</strong></div>
      </div>
      <div className="admin-grid">
        <div className="card"><h3 style={{ fontWeight: 600, fontSize: 15 }}>Revenue by month</h3>
          <div style={{ height: 260 }}>
            <ResponsiveContainer>
              <AreaChart data={d.monthly.map((m) => ({ ...m, revenue: Number(m.revenue) }))} margin={{ left: 0, right: 8, top: 8 }}>
                <defs><linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f59e0b" stopOpacity={0.3} /><stop offset="100%" stopColor="#f59e0b" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} width={48} />
                <Tooltip formatter={(v) => inr(v)} />
                <Area type="monotone" dataKey="revenue" stroke="#f59e0b" strokeWidth={2} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card"><h3 style={{ fontWeight: 600, fontSize: 15 }}>Rides by category</h3>
          <div style={{ height: 200 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={d.categories.map((c) => ({ ...c, value: Number(c.value) }))} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                  {d.categories.map((c, i) => <Cell key={c.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'grid', gap: 6, fontSize: 13, marginTop: 8 }}>
            {d.categories.map((c, i) => (
              <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length] }} />
                {c.name} <strong style={{ marginLeft: 'auto' }}>{c.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="card"><h3 style={{ fontWeight: 600, fontSize: 15 }}>Recent rides</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="data">
            <thead><tr><th>ID</th><th>Rider</th><th>Route</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {d.recent.map((r) => (
                <tr key={r.id}><td>#{r.id}</td><td>{r.rider}</td><td>{r.pickup_name} → {r.drop_name}</td><td>{inr(r.total)}</td><td><span className={`status ${r.status}`}>{r.status}</span></td><td>{fmtDate(r.created_at)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
