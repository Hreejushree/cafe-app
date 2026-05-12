import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import OrderStatusPage from './pages/OrderStatusPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';

// Only logged-in regular customers can access
function CustomerRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  return children;
}

// Only logged-in admins (is_staff) can access
function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/menu" replace />;
  return children;
}

// Redirect already-logged-in users away from login/signup
function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/menu'} replace />;
  return children;
}

const HIDE_NAVBAR = ['/login', '/signup', '/admin/login', '/forgot-password'];

function AppShell() {
  const [cartOpen, setCartOpen] = useState(false);
  const location = useLocation();
  const { loading } = useAuth();

  const hideNav =
    HIDE_NAVBAR.includes(location.pathname) ||
    location.pathname.startsWith('/admin');

  if (loading) return null;

  return (
    <>
      {!hideNav && <Navbar onCartToggle={() => setCartOpen(o => !o)} />}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      <Routes>
        {/* Customer routes */}
        <Route path="/" element={<CustomerRoute><HomePage /></CustomerRoute>} />
        <Route path="/menu" element={<CustomerRoute><MenuPage /></CustomerRoute>} />
        <Route path="/order-status/:id" element={<CustomerRoute><OrderStatusPage /></CustomerRoute>} />

        {/* Guest-only routes */}
        <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
        <Route path="/signup" element={<GuestRoute><SignupPage /></GuestRoute>} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Admin routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/*" element={<AdminRoute><AdminDashboard /></AdminRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster position="top-right" />
        <AppShell />
      </AuthProvider>
    </Router>
  );
}

export default App;
