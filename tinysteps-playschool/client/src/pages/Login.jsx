import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useStore } from '../context/Store.jsx';
export default function Login() {
  const { refreshUser } = useStore();
  const [params] = useSearchParams(); const nav = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async e => { e.preventDefault(); setError(''); setBusy(true);
    try { await api('/auth/login', { method: 'POST', body: form }); await refreshUser(); const next = params.get('next'); nav(next && next.startsWith('/') ? next : '/dashboard'); }
    catch (err) { setError(err.message); } finally { setBusy(false); } };
  return <div className="auth"><div className="auth-side"><div><h2>Welcome back, parent!</h2><p>Sign in to see your child's day, attendance and fee status.</p></div></div>
    <div className="auth-main"><form className="auth-form" onSubmit={submit}><h1>Sign in</h1><p className="sub">Use your registered email and password.</p>
      {error && <div className="alert alert-err">{error}</div>}
      <div className="field"><label>Email</label><input type="email" className="input" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></div>
      <div className="field"><label>Password</label><input type="password" className="input" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/></div>
      <button className="btn btn-primary btn-block" disabled={busy}>{busy?'Signing in…':'Sign in'}</button>
      <p className="alt">New parent? <Link className="link" to="/register">Create an account</Link></p></form></div></div>;
}
