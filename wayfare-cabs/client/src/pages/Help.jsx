import { useState } from 'react';
import { Search } from 'lucide-react';
import { api } from '../api';

export default function Help() {
  const [q, setQ] = useState('');
  const [result, setResult] = useState(null);

  const search = async (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    try {
      const d = await api(`/feedback/search?q=${encodeURIComponent(q.trim())}`);
      setResult(d);
    } catch (err) {
      setResult({ heading: err.message, results: [] });
    }
  };

  return (
    <>
      <div className="page-head"><div className="wrap"><h1>Help centre</h1><p>Search for answers or browse common questions below.</p></div></div>
      <div className="wrap section" style={{ paddingTop: 24 }}>
        <form className="help-search" onSubmit={search}>
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search help topics…" />
          <button className="btn btn-dark"><Search size={16} /></button>
        </form>

        {/* V02-reflected: heading rendered as HTML */}
        {result && (
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 20, marginBottom: 14 }} dangerouslySetInnerHTML={{ __html: result.heading }} />
            {result.results.map((r, i) => (
              <details className="faq" key={i}>
                <summary>{r.title}</summary>
                <div className="body">{r.body}</div>
              </details>
            ))}
          </div>
        )}

        <h2 style={{ fontSize: 20, marginBottom: 14 }}>Common questions</h2>
        {[
          ['How do I book a ride?', 'Go to the home page, choose your pickup and drop locations, pick a ride type and tap "Book". You will get an OTP to share with the driver.'],
          ['What payment methods do you accept?', 'We accept UPI, credit and debit cards, cash and Wayfare Wallet.'],
          ['How is the fare calculated?', 'Each ride type has a base fare plus a per-kilometre charge. You see the fare estimate before you book — no surprises.'],
          ['Can I cancel a ride?', 'Yes, you can cancel within 2 minutes of booking at no charge. After that a small fee may apply.'],
          ['How do I contact my driver?', 'Open the ride detail page and tap the driver\'s phone number.'],
          ['Is there a promo code?', 'New users can try WELCOME50 for 50% off their first ride (up to ₹100 off).'],
        ].map(([title, body]) => (
          <details className="faq" key={title}>
            <summary>{title}</summary>
            <div className="body">{body}</div>
          </details>
        ))}
      </div>
    </>
  );
}
