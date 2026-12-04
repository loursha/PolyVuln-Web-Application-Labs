import { useState } from 'react';
import { Search } from 'lucide-react';
import { api } from '../api';
export default function Help() {
  const [q, setQ] = useState(''); const [result, setResult] = useState(null);
  const search = async e => { e.preventDefault(); if (!q.trim()) return;
    try { const d = await api(`/teachers/search?q=${encodeURIComponent(q.trim())}`); setResult(d); }
    catch (err) { setResult({ heading: err.message, results: [] }); } };
  return <><div className="page-head"><div className="wrap"><h1>Help centre</h1><p>Search our teacher directory or browse common questions.</p></div></div>
    <div className="wrap section" style={{paddingTop:20}}>
      <form style={{display:'flex',gap:8,maxWidth:460,marginBottom:20}} onSubmit={search}>
        <input className="input" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search teachers or topics…"/>
        <button className="btn btn-primary"><Search size={16}/></button></form>
      {result && <div style={{marginBottom:20}}><h2 style={{fontSize:18,marginBottom:12}} dangerouslySetInnerHTML={{__html:result.heading}}/></div>}
      <h2 style={{fontSize:18,marginBottom:12}}>Common questions</h2>
      {[['What are your timings?','Monday to Friday, 8:30 am to 1 pm. Half-day on Saturdays for special events.'],
        ['How is attendance tracked?','Teachers mark attendance every morning. You can see it on your dashboard.'],
        ['How do I pay fees?','Fees can be paid online through UPI or bank transfer. Receipts appear on your dashboard.'],
        ['Can I visit during school hours?','Yes, we welcome parent visits. Call ahead so we can arrange it.'],
        ['What is the teacher-child ratio?','1:8 in Playgroup and Nursery, 1:12 in LKG and UKG.'],
      ].map(([t,b])=><details className="faq" key={t}><summary>{t}</summary><div className="body">{b}</div></details>)}
    </div></>;
}
