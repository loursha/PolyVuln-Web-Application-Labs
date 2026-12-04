import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Car, Clock, Shield, MapPin } from 'lucide-react';
import { api, inr } from '../api';
import { useStore } from '../context/Store.jsx';

function BookingWidget() {
  const { user, notify } = useStore();
  const nav = useNavigate();
  const [places, setPlaces] = useState([]);
  const [cats, setCats] = useState([]);
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [estimate, setEstimate] = useState(null);
  const [selected, setSelected] = useState('');
  const [payment, setPayment] = useState('upi');
  const [promo, setPromo] = useState('');
  const [promoResult, setPromoResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/rides/places').then((d) => { setPlaces(d.places); setCats(d.categories); });
  }, []);

  const getEstimate = async () => {
    if (!pickup || !drop || pickup === drop) return setError('Choose different pickup and drop locations.');
    setError('');
    setEstimate(null);
    try {
      const d = await api('/rides/estimate', { method: 'POST', body: { pickup_id: Number(pickup), drop_id: Number(drop) } });
      setEstimate(d);
      setSelected(d.options[1]?.key || d.options[0]?.key);
    } catch (e) { setError(e.message); }
  };

  const checkPromo = async () => {
    if (!promo.trim()) return;
    try {
      const d = await api(`/rides/promos/validate?code=${encodeURIComponent(promo.trim())}`);
      setPromoResult(d);
    } catch { setPromoResult({ valid: false }); }
  };

  const book = async () => {
    if (!user) return nav('/login?next=/');
    setBusy(true); setError('');
    try {
      const d = await api('/rides', { method: 'POST', body: {
        pickup_id: Number(pickup), drop_id: Number(drop), category: selected,
        payment_method: payment, promo_code: promoResult?.valid ? promo : '',
      }});
      notify(`Ride booked! OTP: ${d.otp}`);
      nav(`/rides/${d.ride_id}`);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const CAR_ICONS = { auto: '🛺', mini: '🚗', sedan: '🚙', suv: '🚐' };

  return (
    <div className="book-widget">
      <h2>Book a ride</h2>
      {error && <div className="alert alert-err">{error}</div>}
      <div className="select-loc">
        <span className="loc-dot" />
        <select className="select" value={pickup} onChange={(e) => { setPickup(e.target.value); setEstimate(null); }}>
          <option value="">Pickup location</option>
          {places.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      <div className="select-loc">
        <span className="loc-dot drop" />
        <select className="select" value={drop} onChange={(e) => { setDrop(e.target.value); setEstimate(null); }}>
          <option value="">Drop location</option>
          {places.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      <button className="btn btn-dark btn-block" onClick={getEstimate} style={{ marginTop: 8 }}>Get fare estimate</button>

      {estimate && (
        <>
          <p style={{ margin: '14px 0 4px', fontSize: 13, color: 'var(--slate-500)' }}>
            {estimate.distance_km} km · ~{estimate.minutes} min
          </p>
          <div className="ride-opts">
            {estimate.options.map((o) => (
              <div key={o.key} className={`ride-opt${selected === o.key ? ' on' : ''}`} onClick={() => setSelected(o.key)}>
                <div className="ico" style={{ fontSize: 24 }}>{CAR_ICONS[o.key]}</div>
                <div className="info"><strong>{o.name}</strong><span>{o.seats} seats · {o.blurb}</span></div>
                <span className="fare">{inr(o.fare)}</span>
              </div>
            ))}
          </div>
          <div className="row-2" style={{ marginBottom: 12 }}>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Payment</label>
              <select className="select" value={payment} onChange={(e) => setPayment(e.target.value)}>
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="cash">Cash</option>
                <option value="wallet">Wallet</option>
              </select>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Promo code</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input className="input" value={promo} onChange={(e) => { setPromo(e.target.value); setPromoResult(null); }} placeholder="WELCOME50" />
                <button className="btn btn-ghost btn-sm" onClick={checkPromo}>Apply</button>
              </div>
              {promoResult && (
                <span style={{ fontSize: 12.5, color: promoResult.valid ? 'var(--emerald-600)' : 'var(--rose-600)', marginTop: 4 }}>
                  {promoResult.valid ? `${promoResult.promo.percent_off}% off (max ${inr(promoResult.promo.max_off)})` : 'Invalid or expired code'}
                </span>
              )}
            </div>
          </div>
          <button className="btn btn-primary btn-block" onClick={book} disabled={busy}>
            {busy ? 'Booking…' : `Book ${cats.find((c) => c.key === selected)?.name || 'ride'}`}
          </button>
        </>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>Your ride across <em>Chennai</em>, one tap away.</h1>
            <p>Autos, sedans and SUVs with drivers who know every shortcut from Mylapore to Ambattur. Safe, metered, air-conditioned.</p>
            <div className="hero-stats">
              <div><strong>50K+</strong><span>Rides completed</span></div>
              <div><strong>200+</strong><span>Active drivers</span></div>
              <div><strong>4.8</strong><span>Average rating</span></div>
            </div>
          </div>
          <BookingWidget />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 style={{ textAlign: 'center', marginBottom: 36 }}>Why riders choose Wayfare</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
            {[
              [Shield, 'Verified drivers', 'Every driver is background-checked and trained. Share your ride status with family in one tap.'],
              [MapPin, 'Door to door', '16 pickup points across Chennai — the airport, Central, T. Nagar, OMR and more.'],
              [Clock, 'Always on time', 'Average pickup in 4 minutes. Track your driver live from the moment you book.'],
              [Car, 'Fair fares', 'Upfront pricing before you book. No surge, no hidden charges, every ride.'],
            ].map(([Icon, title, body]) => (
              <div className="card" key={title} style={{ textAlign: 'center', padding: 28 }}>
                <Icon size={28} color="var(--amber-500)" style={{ margin: '0 auto 12px' }} />
                <h3 style={{ fontSize: 17, marginBottom: 6 }}>{title}</h3>
                <p style={{ fontSize: 14, color: 'var(--slate-500)', maxWidth: '28ch', margin: '0 auto' }}>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
