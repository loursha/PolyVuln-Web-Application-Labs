import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Star } from 'lucide-react';
import { api, fmtDate } from '../api';
import { useStore } from '../context/Store.jsx';
export default function ChildDetail() {
  const { id } = useParams(); const { user, notify } = useStore();
  const [child, setChild] = useState(null); const [att, setAtt] = useState([]); const [reports, setReports] = useState([]);
  const [comments, setComments] = useState({}); const [comment, setComment] = useState(''); const [fbMsg, setFbMsg] = useState(null);
  useEffect(() => { api(`/children/${id}`).then(d=>setChild(d.child)); api(`/children/${id}/attendance`).then(d=>setAtt(d.attendance)); api(`/children/${id}/reports`).then(d=>setReports(d.reports)); }, [id]);
  const loadComments = async rid => { const d = await api(`/teachers/report/${rid}/comments`); setComments(prev=>({...prev,[rid]:d.comments})); };
  const submitComment = async (rid) => { setFbMsg(null);
    try { await api(`/teachers/report/${rid}/comment`, { method:'POST', body:{comment} }); setComment(''); loadComments(rid); setFbMsg({ok:true,text:'Comment posted.'}); }
    catch(e){ setFbMsg({ok:false,text:e.message}); } };
  if (!child) return <div className="loading">Loading…</div>;
  return <><div className="page-head"><div className="wrap"><div className="crumbs"><Link to="/dashboard">Dashboard</Link><span>/</span><span>{child.name}</span></div><h1>{child.name}</h1><p>{child.program} · DOB: {fmtDate(child.dob)}</p></div></div>
    <div className="wrap section" style={{paddingTop:20}}>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
        <div className="card"><h2>Recent attendance</h2>
          {att.length === 0 ? <p style={{color:'var(--slate-500)'}}>No records yet.</p> :
          <div style={{overflowX:'auto'}}><table className="data"><thead><tr><th>Date</th><th>Status</th><th>Note</th></tr></thead>
            <tbody>{att.slice(0,20).map(a=><tr key={a.id}><td>{fmtDate(a.date)}</td><td><span className={`status ${a.status}`}>{a.status}</span></td><td>{a.note||'—'}</td></tr>)}</tbody></table></div>}
        </div>
        <div className="card"><h2>Parent info</h2>
          <div style={{fontSize:15,display:'grid',gap:8}}><div><strong>Parent:</strong> {child.parent_name}</div><div><strong>Email:</strong> {child.parent_email}</div><div><strong>Phone:</strong> {child.parent_phone}</div></div>
        </div>
      </div>
      <h2 style={{marginTop:20,marginBottom:14}}>Daily reports</h2>
      {reports.map(r => <div className="card" key={r.id}>
        <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}><strong>{fmtDate(r.date)}</strong><span style={{fontSize:13,color:'var(--slate-500)'}}>by {r.teacher_name}</span></div>
        <div style={{fontSize:14,display:'grid',gap:4,color:'var(--slate-500)'}}>
          <div>🍽️ {r.meals}</div><div>😴 Nap: {r.nap_minutes} min</div><div>🎯 {r.activities}</div>
        </div>
        <div style={{marginTop:8,fontSize:14.5,color:'var(--slate-700)'}}>{r.teacher_note}</div>
        <div style={{marginTop:12,borderTop:'1px solid var(--line)',paddingTop:10}}>
          <button className="btn btn-ghost btn-sm" onClick={()=>loadComments(r.id)}>View comments</button>
          {comments[r.id] && <div style={{marginTop:8}}>
            {comments[r.id].map(c=><div key={c.id} style={{padding:'6px 0',borderBottom:'1px solid var(--line)'}}>
              <strong style={{fontSize:13}}>{c.full_name}</strong> <span style={{fontSize:12,color:'var(--slate-500)'}}>{fmtDate(c.created_at)}</span>
              <div style={{fontSize:14,color:'var(--slate-500)'}} dangerouslySetInnerHTML={{__html:c.comment}}/>
            </div>)}
          </div>}
          {user && <div style={{marginTop:8}}>
            {fbMsg && <div className={`alert ${fbMsg.ok?'alert-ok':'alert-err'}`}>{fbMsg.text}</div>}
            <div style={{display:'flex',gap:8}}><input className="input" value={comment} onChange={e=>setComment(e.target.value)} placeholder="Add a comment…" style={{flex:1}}/>
              <button className="btn btn-primary btn-sm" onClick={()=>submitComment(r.id)}>Post</button></div>
          </div>}
        </div>
      </div>)}
    </div></>;
}
