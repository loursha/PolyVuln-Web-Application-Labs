import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useStore } from '../context/Store.jsx';
export default function Register() {
  const { refreshUser } = useStore(); const nav = useNavigate();
  const [form, setForm] = useState({ full_name:'',email:'',phone:'',password:'',child_name:'' });
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const set = k => e => setForm({...form,[k]:e.target.value});
  const submit = async e => { e.preventDefault(); setError(''); setBusy(true);
    try { await api('/auth/register', { method:'POST', body:form }); await refreshUser(); nav('/dashboard'); }
    catch (err) { setError(err.message); } finally { setBusy(false); } };
  return <div className="auth"><div className="auth-side"><div><h2>Join TinySteps!</h2><p>Create an account to track your child's progress and manage fees online.</p></div></div>
    <div className="auth-main"><form className="auth-form" onSubmit={submit}><h1>Create account</h1><p className="sub">Parent registration for the TinySteps portal.</p>
      {error && <div className="alert alert-err">{error}</div>}
      <div className="field"><label>Your full name</label><input className="input" value={form.full_name} onChange={set('full_name')} required/></div>
      <div className="field"><label>Email</label><input type="email" className="input" value={form.email} onChange={set('email')} required/></div>
      <div className="row-2"><div className="field"><label>Mobile</label><input className="input" value={form.phone} onChange={set('phone')} required/></div>
        <div className="field"><label>Password</label><input type="password" className="input" value={form.password} onChange={set('password')} minLength={8} required/></div></div>
      <div className="field"><label>Child's name</label><input className="input" value={form.child_name} onChange={set('child_name')} required/></div>
      <button className="btn btn-primary btn-block" disabled={busy}>{busy?'Creating…':'Create account'}</button>
      <p className="alt">Already registered? <Link className="link" to="/login">Sign in</Link></p></form></div></div>;
}
