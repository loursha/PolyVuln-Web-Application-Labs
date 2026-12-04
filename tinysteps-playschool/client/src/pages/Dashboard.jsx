import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fmtDate, inr } from '../api';
import { useStore } from '../context/Store.jsx';
export default function Dashboard() {
  const { user } = useStore();
  const [children, setChildren] = useState(null);
  const [fees, setFees] = useState(null);
  useEffect(() => { api('/children').then(d=>setChildren(d.children)); api('/fees').then(d=>setFees(d.fees)); }, []);
  return <><div className="page-head"><div className="wrap"><h1>Hello, {user.full_name.split(' ')[0]}</h1><p>Your children's dashboard.</p></div></div>
    <div className="wrap section" style={{paddingTop:20}}>
      <h2 style={{marginBottom:14}}>Your children</h2>
      {!children ? <div className="loading">Loading…</div> : children.map(c=> <Link to={`/children/${c.id}`} key={c.id} className="card" style={{textDecoration:'none'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div><strong style={{fontSize:17}}>{c.name}</strong><div style={{fontSize:13,color:'var(--slate-500)',marginTop:2}}>{c.program} · {c.total_days} attendance records</div></div>
          <span className="btn btn-ghost btn-sm">View →</span>
        </div></Link>)}
      <h2 style={{marginTop:24,marginBottom:14}}>Fees</h2>
      {!fees ? <div className="loading">Loading…</div> : <div style={{overflowX:'auto'}}><table className="data">
        <thead><tr><th>Child</th><th>Term</th><th>Amount</th><th>Status</th><th>Receipt</th><th>Due</th></tr></thead>
        <tbody>{fees.map(f=><tr key={f.id}><td>{f.child_name}</td><td>{f.term}</td><td>{inr(f.amount)}</td>
          <td><span className={`status ${f.status}`}>{f.status}</span></td><td>{f.receipt_no||'—'}</td><td>{fmtDate(f.due_date)}</td></tr>)}</tbody></table></div>}
    </div></>;
}
