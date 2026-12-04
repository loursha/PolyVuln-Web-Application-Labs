import { Link } from 'react-router-dom';
import { GraduationCap, Palette, Music, Users } from 'lucide-react';

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>Where little minds bloom.</h1>
            <p>A warm, creative playschool in Gopalapuram, Chennai. Play-based learning for children aged 2 to 6, with small classes, trained teachers and a garden they can dig in.</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <Link className="btn" to="/register" style={{ background: '#fff', color: 'var(--purple)' }}>Enrol your child</Link>
              <Link className="btn btn-ghost" to="/gallery" style={{ color: '#fff', borderColor: 'rgba(255,255,255,.4)' }}>See the gallery</Link>
            </div>
          </div>
          <div className="hero-cards">
            {[[GraduationCap, '🎓', 'Qualified teachers', 'B.Ed and Montessori-certified faculty in every class.'],
              [Palette, '🎨', 'Art & play', 'Painting, clay, sand, water play and an outdoor garden.'],
              [Music, '🎵', 'Music & movement', 'Rhymes, instruments and a weekly Bharatanatyam session.'],
              [Users, '👨‍👩‍👧', 'Parent connect', 'Daily reports, photos and attendance — right on your phone.'],
            ].map(([, emoji, title, body]) => (
              <div className="hero-card" key={title}>
                <div className="emoji">{emoji}</div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 style={{ textAlign: 'center', marginBottom: 8 }}>Our programs</h2>
          <p style={{ textAlign: 'center', color: 'var(--slate-500)', marginBottom: 28 }}>Every stage of early learning, from first steps to school readiness.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>
            {[['🧸', 'Playgroup', '2–3 years', 'Sensory play, free exploration and social first steps in a safe, colourful room.'],
              ['📚', 'Nursery', '3–4 years', 'Stories, phonics, numbers and art — the building blocks of learning through play.'],
              ['✏️', 'LKG', '4–5 years', 'Reading readiness, writing, simple maths and science experiments.'],
              ['🎒', 'UKG', '5–6 years', 'School-ready skills: reading fluency, writing, mental maths and project work.'],
            ].map(([emoji, name, age, desc]) => (
              <div className="card" key={name} style={{ textAlign: 'center', padding: 24 }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>{emoji}</div>
                <h3 style={{ fontSize: 17 }}>{name}</h3>
                <div style={{ fontSize: 13, color: 'var(--purple)', fontWeight: 700, marginBottom: 8 }}>{age}</div>
                <p style={{ fontSize: 14, color: 'var(--slate-500)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ background: 'var(--purple-light)', padding: '48px 0' }}>
        <div className="wrap" style={{ textAlign: 'center' }}>
          <h2>Visit us</h2>
          <p style={{ color: 'var(--slate-500)', margin: '8px auto 20px', maxWidth: '50ch' }}>
            12 Cathedral Road, Gopalapuram, Chennai 600086. Open Monday to Friday, 8:30 am to 1 pm. Call 044 2460 5050 for a tour.
          </p>
          <Link className="btn btn-primary" to="/register">Register for admission</Link>
        </div>
      </section>
    </>
  );
}
