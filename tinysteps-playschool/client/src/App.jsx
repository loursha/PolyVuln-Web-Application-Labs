import { useEffect } from 'react';
import { Routes, Route, useLocation, Outlet } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ChildDetail from './pages/ChildDetail.jsx';
import Gallery from './pages/Gallery.jsx';
import Help from './pages/Help.jsx';
import Account from './pages/Account.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminEnquiries from './pages/admin/AdminEnquiries.jsx';
import AdminChildren from './pages/admin/AdminChildren.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminTeachers from './pages/admin/AdminTeachers.jsx';

function PortalLayout() {
  return <><Header /><main><Outlet /></main><Footer /></>;
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <Routes>
      <Route element={<PortalLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
        <Route path="/children/:id" element={<RequireAuth><ChildDetail /></RequireAuth>} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/help" element={<Help />} />
        <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
      </Route>
      <Route path="/admin" element={<RequireAuth roles={['admin', 'staff']}><AdminLayout /></RequireAuth>}>
        <Route index element={<AdminDashboard />} />
        <Route path="enquiries" element={<AdminEnquiries />} />
        <Route path="children" element={<AdminChildren />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="teachers" element={<AdminTeachers />} />
      </Route>
    </Routes>
  );
}
