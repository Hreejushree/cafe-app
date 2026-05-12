import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';
import { useCartStore } from '../store/cartStore';
import './HomePage.css';

export default function HomePage() {
  const addItem = useCartStore(s => s.addItem);

  const { data: popularItems } = useQuery({
    queryKey: ['popular'],
    queryFn: () => api.get('popular/').then(r => r.data),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('categories/').then(r => r.data),
  });

  return (
    <div className="home-page" id="home-page">
      {/* ── Hero Section ──────────────────────────────── */}
      <section className="hero-section">
        <div className="hero-bg-shapes">
          <div className="hero-circle hc1"></div>
          <div className="hero-circle hc2"></div>
          <div className="hero-circle hc3"></div>
        </div>
        <div className="hero-content">
          <span className="hero-badge">☕ Freshly Brewed Daily</span>
          <h1 className="hero-title">
            Crafted With <span className="hero-accent">Passion</span>,<br />
            Served With Love
          </h1>
          <p className="hero-subtitle">
            Discover our handcrafted coffee, seasonal treats, and comfort food — 
            order right from your table with a tap.
          </p>
          <div className="hero-actions">
            <Link to="/menu" className="hero-btn hero-btn-primary" id="hero-browse-menu">
              Browse Menu <span className="hero-arrow">→</span>
            </Link>
            <a href="#popular-section" className="hero-btn hero-btn-secondary">
              See What's Popular
            </a>
          </div>
          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-number">50+</span>
              <span className="stat-label">Menu Items</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">4.8★</span>
              <span className="stat-label">Avg Rating</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">10 min</span>
              <span className="stat-label">Avg Prep</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────── */}
      <section className="features-section">
        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-icon">📱</span>
            <h3>Scan & Order</h3>
            <p>Scan the QR code at your table and browse the full menu from your phone.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">⚡</span>
            <h3>Real-Time Tracking</h3>
            <p>Track your order in real-time from preparation to your table — no guessing.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🍳</span>
            <h3>Fresh Ingredients</h3>
            <p>Every dish is made-to-order with locally sourced, seasonal ingredients.</p>
          </div>
        </div>
      </section>

      {/* ── Popular Items ─────────────────────────────── */}
      {popularItems && popularItems.length > 0 && (
        <section className="home-popular-section" id="popular-section">
          <div className="section-header">
            <h2 className="section-title">🔥 Trending This Week</h2>
            <Link to="/menu" className="section-link">View Full Menu →</Link>
          </div>
          <div className="home-popular-grid">
            {popularItems.slice(0, 4).map((item, i) => (
              <div
                key={item.id}
                className="home-popular-card"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="pop-card-img">
                  {item.image
                    ? <img src={`http://localhost:8000${item.image}`} alt={item.name} />
                    : <div className="pop-placeholder">☕</div>
                  }
                  <span className="pop-rank">#{i + 1}</span>
                </div>
                <div className="pop-card-body">
                  <h4 className="pop-card-name">{item.name}</h4>
                  <div className="pop-card-footer">
                    <span className="pop-card-price">Rs. {item.price}</span>
                    <button
                      className="pop-add-btn"
                      onClick={() => {
                        addItem(item);
                        toast.success(`Added ${item.name}`);
                      }}
                    >+ Add</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Categories Preview ────────────────────────── */}
      {categories && categories.length > 0 && (
        <section className="home-categories-section">
          <div className="section-header">
            <h2 className="section-title">📂 Explore Categories</h2>
          </div>
          <div className="home-cat-grid">
            {categories.map((cat, i) => (
              <Link
                to={`/menu?cat=${cat.slug}`}
                key={cat.id}
                className="home-cat-card"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <div className="cat-card-icon">
                  {cat.image
                    ? <img src={`${cat.image}`} alt={cat.name} />
                    : <span className="cat-emoji">🍴</span>
                  }
                </div>
                <h4 className="cat-card-name">{cat.name}</h4>
                <span className="cat-card-count">{cat.items?.length || 0} items</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── CTA Banner ────────────────────────────────── */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Order?</h2>
          <p>Browse our full menu, add your favorites, and place your order in seconds.</p>
          <Link to="/menu" className="hero-btn hero-btn-primary cta-btn">
            Start Ordering <span className="hero-arrow">→</span>
          </Link>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────── */}
      <footer className="home-footer">
        <p>© 2026 Café Connect. Brewed with ❤️</p>
      </footer>
    </div>
  );
}
