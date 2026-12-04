import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Star, Phone, MapPin } from 'lucide-react';
import { api, inr, fmtDate, fmtTime } from '../api';
import { useStore } from '../context/Store.jsx';

export default function RideDetail() {
  const { id } = useParams();
  const { user, notify } = useStore();
  const [ride, setRide] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [fbMsg, setFbMsg] = useState(null);

  useEffect(() => {
    api(`/rides/${id}`).then((d) => setRide(d.ride)).catch((e) => setError(e.message));
    api(`/feedback/ride/${id}`).then((d) => setFeedback(d.feedback)).catch(() => {});
  }, [id]);

  const submitFeedback = async (e) => {
    e.preventDefault(); setFbMsg(null);
    try {
      await api(`/feedback/ride/${id}`, { method: 'POST', body: { rating, comment } });
      setComment('');
      setFbMsg({ ok: true, text: 'Thanks for your feedback!' });
      api(`/feedback/ride/${id}`).then((d) => setFeedback(d.feedback));
    } catch (err) { setFbMsg({ ok: false, text: err.message }); }
  };

  if (error) return <div className="wrap section"><div className="empty"><h3>Ride not found</h3><p>{error}</p><Link className="btn btn-primary" to="/rides">My rides</Link></div></div>;
  if (!ride) return <div className="loading">Loading…</div>;

  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <div className="crumbs"><Link to="/rides">My rides</Link><span>/</span><span>Ride #{ride.id}</span></div>
          <h1>Ride #{ride.id}</h1>
        </div>
      </div>
      <div className="wrap section" style={{ paddingTop: 24 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="card">
            <h2>Trip details</h2>
            <div style={{ display: 'grid', gap: 10, fontSize: 15 }}>
              <div><MapPin size={15} style={{ verticalAlign: -2 }} /> <strong>Pickup:</strong> {ride.pickup_name}</div>
              <div><MapPin size={15} style={{ verticalAlign: -2, color: 'var(--rose-600)' }} /> <strong>Drop:</strong> {ride.drop_name}</div>
              <div><strong>Distance:</strong> {ride.distance_km} km</div>
              <div><strong>Category:</strong> {ride.category}</div>
              <div><strong>Payment:</strong> {ride.payment_method}</div>
              <div><strong>Fare:</strong> {inr(ride.fare)} {Number(ride.discount) > 0 && <span style={{ color: 'var(--emerald-600)' }}>(−{inr(ride.discount)} promo)</span>}</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>Total: {inr(ride.total)}</div>
              <div><span className={`status ${ride.status}`}>{ride.status}</span></div>
              <div style={{ fontSize: 13, color: 'var(--slate-500)' }}>
                Booked: {fmtDate(ride.created_at)} {fmtTime(ride.created_at)}
                {ride.completed_at && <> · Completed: {fmtTime(ride.completed_at)}</>}
              </div>
              {ride.otp && <div style={{ fontSize: 13 }}>OTP: <strong>{ride.otp}</strong></div>}
            </div>
          </div>
          <div className="card">
            <h2>Driver</h2>
            {ride.driver_name ? (
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--slate-100)', overflow: 'hidden', flexShrink: 0 }}>
                  {ride.driver_photo && <img src={`/static/drivers/${ride.driver_photo}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                </div>
                <div>
                  <strong style={{ fontSize: 17 }}>{ride.driver_name}</strong>
                  <div style={{ fontSize: 14, color: 'var(--slate-500)', marginTop: 4 }}>{ride.vehicle} · {ride.plate}</div>
                  <div style={{ fontSize: 14, marginTop: 4 }}><Phone size={13} /> {ride.driver_phone}</div>
                  <div className="stars" style={{ marginTop: 4 }}><Star size={14} /> {ride.driver_rating}</div>
                </div>
              </div>
            ) : <p style={{ color: 'var(--slate-500)' }}>Driver information not available.</p>}
          </div>
        </div>

        {/* Feedback section — V02 stored XSS via dangerouslySetInnerHTML on comments */}
        <div className="card" style={{ marginTop: 20 }}>
          <h2>Ride feedback</h2>
          {feedback.length === 0 && <p style={{ color: 'var(--slate-500)', marginBottom: 14 }}>No feedback yet.</p>}
          {feedback.map((f) => (
            <div key={f.id} style={{ padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <strong>{f.full_name}</strong>
                <span className="stars"><Star size={13} /> {f.rating}/5</span>
              </div>
              <div style={{ fontSize: 14.5, color: 'var(--slate-500)' }} dangerouslySetInnerHTML={{ __html: f.comment }} />
            </div>
          ))}
          {user && (
            <form onSubmit={submitFeedback} style={{ marginTop: 16 }}>
              {fbMsg && <div className={`alert ${fbMsg.ok ? 'alert-ok' : 'alert-err'}`}>{fbMsg.text}</div>}
              <div style={{ display: 'flex', gap: 4, marginBottom: 10 }}>
                {[1,2,3,4,5].map((n) => (
                  <button type="button" key={n} onClick={() => setRating(n)} style={{ border: 0, background: 'none', cursor: 'pointer', color: n <= rating ? 'var(--amber-400)' : 'var(--slate-300)' }}>
                    <Star size={22} fill="currentColor" />
                  </button>
                ))}
              </div>
              <div className="field"><textarea className="textarea" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How was your ride?" required /></div>
              <button className="btn btn-primary">Submit feedback</button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
