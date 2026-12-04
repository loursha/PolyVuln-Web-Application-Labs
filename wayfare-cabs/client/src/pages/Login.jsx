import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useStore } from '../context/Store.jsx';

export default function Login() {
  const { refreshUser } = useStore();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      await api('/auth/login', { method: 'POST', body: form });
      await refreshUser();
      const next = params.get('next');
      nav(next && next.startsWith('/') ? next : '/');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="auth">
      <div className="auth-side">
        <div>
          <h2>Get there <em>faster.</em></h2>
          <p>Sign in to book rides, track drivers and manage your account.</p>
        </div>
      </div>
      <div className="auth-main">
        <form className="auth-form" onSubmit={submit}>
          <h1>Sign in</h1>
          <p className="sub">Enter your username or email and password.</p>
          {error && <div className="alert alert-err">{error}</div>}
          <div className="field">
            <label htmlFor="u">Username or email</label>
            <input id="u" className="input" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} autoComplete="username" required />
          </div>
          <div className="field">
            <label htmlFor="p">Password</label>
            <input id="p" type="password" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password" required />
          </div>
          <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <p className="alt">New here? <Link className="link" to="/register">Create an account</Link></p>
        </form>
      </div>
    </div>
  );
}
