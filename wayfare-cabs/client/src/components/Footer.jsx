import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-top" style={{ paddingBottom: 0 }}>
        <div>
          <div className="brand" style={{ color: '#fff', fontSize: 22 }}>
            Way<em style={{ color: 'var(--amber-400)' }}>fare</em>
          </div>
          <p className="about">Chennai's own cab service. Rides across the city with drivers who know every shortcut.</p>
        </div>
        <div>
          <h4>Ride</h4>
          <ul>
            <li><Link to="/">Book a cab</Link></li>
            <li><Link to="/rides">My rides</Link></li>
            <li><Link to="/help">Help centre</Link></li>
          </ul>
        </div>
        <div>
          <h4>Company</h4>
          <ul>
            <li><a href="#">About us</a></li>
            <li><a href="#">Careers</a></li>
            <li><a href="#">Drive with us</a></li>
          </ul>
        </div>
        <div>
          <h4>Contact</h4>
          <ul>
            <li><a href="mailto:support@wayfare.in">support@wayfare.in</a></li>
            <li><a href="tel:+914428009090">044 2800 9090</a></li>
            <li>216 Anna Salai, Chennai 600002</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="wrap">
          <span className="pv"><img src="/polyvuln.png" alt="PolyVuln" /> © PolyVuln 2026</span>
          <span>Wayfare Cabs Pvt Ltd, Chennai</span>
        </div>
      </div>
    </footer>
  );
}
