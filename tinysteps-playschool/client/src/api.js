export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  const csrf = document.cookie.split('; ').find(c => c.startsWith('ts_csrf='));
  if (csrf) headers['X-CSRF-Token'] = csrf.split('=')[1];
  const res = await fetch(`/api${path}`, { method, credentials: 'include', headers, body: body ? JSON.stringify(body) : undefined });
  let data = {}; try { data = await res.json(); } catch {}
  if (!res.ok) { const err = new Error(data.error || 'Something went wrong.'); err.status = res.status; err.data = data; throw err; }
  return data;
}
export const inr = n => `₹${Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:0})}`;
export const fmtDate = d => { if (!d) return '—'; return new Date(String(d).replace(' ','T')).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}); };
export const initials = (name='') => name.split(' ').map(p=>p[0]).slice(0,2).join('').toUpperCase();
