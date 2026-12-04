import { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { Baby, Users, GraduationCap, IndianRupee } from 'lucide-react';
import { api, inr } from '../../api';
const PIE_COLORS = ['#6C63FF','#10B981','#F59E0B','#E11D48'];
export default function AdminDashboard() {
  const [d, setD] = useState(null);
  useEffect(() => { api('/admin/stats').then(setD); }, []);
  if (!d) return <div className="loading">Loading…</div>;
  return <><div className="admin-top"><div><h1>Overview</h1></div></div>
    <div className="kpis">
      <div className="kpi"><span><Baby size={13}/> Children</span><strong>{d.totals.children}</strong></div>
      <div className="kpi"><span><Users size={13}/> Parents</span><strong>{d.totals.parents}</strong></div>
      <div className="kpi"><span><GraduationCap size={13}/> Teachers</span><strong>{d.totals.teachers}</strong></div>
      <div className="kpi"><span><IndianRupee size={13}/> Collected</span><strong>{inr(d.totals.fees_collected)}</strong></div>
    </div>
    <div className="admin-grid">
      <div className="card"><h3 style={{fontWeight:700,fontSize:14}}>Fee collections by month</h3>
        <div style={{height:240}}><ResponsiveContainer><AreaChart data={d.monthly.map(m=>({...m,revenue:Number(m.revenue)}))} margin={{left:0,right:8,top:8}}>
          <defs><linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6C63FF" stopOpacity={.3}/><stop offset="100%" stopColor="#6C63FF" stopOpacity={0}/></linearGradient></defs>
          <CartesianGrid stroke="#f1f5f9" vertical={false}/><XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12}/>
          <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`} width={48}/>
          <Tooltip formatter={v=>inr(v)}/><Area type="monotone" dataKey="revenue" stroke="#6C63FF" strokeWidth={2} fill="url(#rev)"/>
        </AreaChart></ResponsiveContainer></div></div>
      <div className="card"><h3 style={{fontWeight:700,fontSize:14}}>Children by program</h3>
        <div style={{height:180}}><ResponsiveContainer><PieChart><Pie data={d.programs.map(p=>({...p,value:Number(p.value)}))} dataKey="value" nameKey="name" innerRadius={45} outerRadius={72} paddingAngle={2}>
          {d.programs.map((p,i)=><Cell key={p.name} fill={PIE_COLORS[i%PIE_COLORS.length]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div>
        <div style={{display:'grid',gap:4,fontSize:12.5,marginTop:6}}>{d.programs.map((p,i)=>
          <div key={p.name} style={{display:'flex',alignItems:'center',gap:6}}><span style={{width:8,height:8,borderRadius:2,background:PIE_COLORS[i%PIE_COLORS.length]}}/>{p.name}<strong style={{marginLeft:'auto'}}>{p.value}</strong></div>)}
        </div></div>
    </div></>;
}
