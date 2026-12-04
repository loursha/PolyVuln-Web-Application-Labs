import { useEffect } from 'react';
import { Routes, Route, useLocation, Outlet } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Rides from './pages/Rides.jsx';
import RideDetail from './pages/RideDetail.jsx';
import Help from './pages/Help.jsx';
import Account from './pages/Account.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import AdminRides from './pages/admin/AdminRides.jsx';
import AdminDrivers from './pages/admin/AdminDrivers.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminPromos from './pages/admin/AdminPromos.jsx';

function StoreLayout() {
  return (
    <>
      <Header />
      <main><Outlet /></main>
      <Footer />
    </>
  );
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <Routes>
      <Route element={<StoreLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/rides" element={<RequireAuth><Rides /></RequireAuth>} />
        <Route path="/rides/:id" element={<RequireAuth><RideDetail /></RequireAuth>} />
        <Route path="/help" element={<Help />} />
        <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
      </Route>
      <Route path="/admin" element={<RequireAuth roles={['admin', 'staff']}><AdminLayout /></RequireAuth>}>
        <Route index element={<Dashboard />} />
        <Route path="rides" element={<AdminRides />} />
        <Route path="drivers" element={<AdminDrivers />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="promos" element={<AdminPromos />} />
      </Route>
    </Routes>
  );
}
