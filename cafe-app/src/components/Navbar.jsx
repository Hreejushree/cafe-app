import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCartStore } from '../store/cartStore';
import './Navbar.css';

export default function Navbar({ onCartToggle }) {
  const location = useLocation();
  const { user, logout } = useAuth();
  const cartCount = useCartStore(state =>
    state.items.reduce((sum, i) => sum + i.quantity, 0)
  );

  const navLink = (path, icon, label) => (
    <Link
      to={path}
      className={`nav-link${location.pathname === path ? ' active' : ''}`}
    >
      <span className="nav-link-icon">{icon}</span>
      <span>{label}</span>
    </Link>
  );

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <span className="nav-brand-icon">☕</span>
        <span className="nav-brand-text">Vienna Café</span>
      </Link>

      <div className="nav-actions">
        {navLink('/', '🏠', 'Home')}
        {navLink('/menu', '🍽️', 'Menu')}
        <button className="nav-cart-btn" onClick={onCartToggle} aria-label="Open cart">
          <span className="cart-icon-wrap">
            🛒
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </span>
        </button>

        {!user ? (
          <div className="nav-auth-group">
            <Link to="/login" className="nav-auth-btn nav-auth-login">Login</Link>
            <Link to="/signup" className="nav-auth-btn nav-auth-signup">Sign Up</Link>
          </div>
        ) : (
          <div className="nav-profile-group">
            <span style={{ color: 'rgba(232,229,216,0.7)', fontSize: '0.85rem' }}>Hi, {user.username}</span>
            <button className="nav-logout-btn" onClick={logout}>Logout</button>
          </div>
        )}
      </div>
    </nav>
  );
}
