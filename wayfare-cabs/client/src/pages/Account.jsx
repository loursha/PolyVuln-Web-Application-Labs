import { useState } from 'react';
import { User, Mail, Shield } from 'lucide-react';
import { api, initials } from '../api';
import { useStore } from '../context/Store.jsx';

function Msg({ m }) { return m ? <div className={`alert ${m.ok ? 'alert-ok' : 'alert-err'}`}>{m.text}</div> : null; }

function Profile() {
  const { user, refreshUser } = useStore();
  const [form, setForm] = useState({ full_name: user.full_name, phone: user.phone || '' });
  const [url, setUrl] = useState('');
  const [msg, setMsg] = useState(null);
  const [avMsg, setAvMsg] = useState(null);

  const save = async (e) => {
    e.preventDefault();
    try {
      await api('/account/profile', { method: 'PUT', body: form });
      await refreshUser();
      setMsg({ ok: true, text: 'Profile saved.' });
    } catch (err) { setMsg({ ok: false, text: err.message }); }
  };

  const importAvatar = async (e) => {
    e.preventDefault();
    try {
      await api('/account/avatar', { method: 'POST', body: { url } });
      await refreshUser();
      setUrl('');
      setAvMsg({ ok: true, text: 'Photo updated.' });
    } catch (err) { setAvMsg({ ok: false, text: err.message }); }
  };

  return (
    <>
      <div className="card">
        <h2>Profile photo</h2>
        <Msg m={avMsg} />
        <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginBottom: 16 }}>
          <span className="avatar-lg">{user.avatar ? <img src={user.avatar} alt="" /> : initials(user.full_name)}</span>
          <form onSubmit={importAvatar} style={{ flex: 1 }}>
            <label style={{ fontWeight: 600, fontSize: 13.5 }}>Import from URL</label>
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              <input className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com/photo.jpg" required />
              <button className="btn btn-dark">Import</button>
            </div>
          </form>
        </div>
      </div>
      <form className="card" onSubmit={save}>
        <h2>Personal details</h2>
        <Msg m={msg} />
        <div className="field"><label>Full name</label><input className="input" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required /></div>
        <div className="field"><label>Mobile</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        <button className="btn btn-primary">Save</button>
      </form>
    </>
  );
}

function Email() {
  const { user, refreshUser } = useStore();
  const [email, setEmail] = useState(user.email);
  const [msg, setMsg] = useState(null);
  const save = async (e) => {
    e.preventDefault();
    try {
      await api('/account/email', { method: 'POST', body: { email } });
      await refreshUser();
      setMsg({ ok: true, text: 'Email updated.' });
    } catch (err) { setMsg({ ok: false, text: err.message }); }
  };
  return (
    <form className="card" onSubmit={save}>
      <h2>Email address</h2>
      <Msg m={msg} />
      <div className="field"><label>Email</label><input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
      <button className="btn btn-primary">Update email</button>
    </form>
  );
}

export default function Account() {
  const { user } = useStore();
  const [tab, setTab] = useState('profile');
  return (
    <>
      <div className="page-head"><div className="wrap"><h1>Account</h1><p>Manage your profile and settings.</p></div></div>
      <div className="wrap account">
        <nav className="side-nav">
          <button className={tab === 'profile' ? 'on' : ''} onClick={() => setTab('profile')}><User size={16} /> Profile</button>
          <button className={tab === 'email' ? 'on' : ''} onClick={() => setTab('email')}><Mail size={16} /> Email</button>
        </nav>
        <section>
          {tab === 'profile' && <Profile />}
          {tab === 'email' && <Email />}
        </section>
      </div>
    </>
  );
}
