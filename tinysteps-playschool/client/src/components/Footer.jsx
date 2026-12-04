import { Link } from 'react-router-dom';
export default function Footer() {
  return <footer className="footer"><div className="wrap">
    <div><div className="brand" style={{color:'#fff',fontSize:20}}>🌱 TinySteps</div><p className="about">A loving playschool in Chennai where little ones learn through play, art, music and discovery.</p></div>
    <div><h4>Parents</h4><ul><li><Link to="/dashboard">Dashboard</Link></li><li><Link to="/gallery">Gallery</Link></li><li><Link to="/help">Help centre</Link></li></ul></div>
    <div><h4>Contact</h4><ul><li>admin@tinysteps.in</li><li>044 2460 5050</li><li>12 Cathedral Road, Gopalapuram, Chennai 600086</li></ul></div>
  </div><div className="footer-bottom"><div className="wrap"><span className="pv"><img src="/polyvuln.png" alt="PolyVuln"/> © PolyVuln 2026</span><span>TinySteps Educare Pvt Ltd, Chennai</span></div></div></footer>;
}
