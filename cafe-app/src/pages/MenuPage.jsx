import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';
import { useCartStore } from '../store/cartStore';
import './MenuPage.css';

function Recommendations({ itemId }) {
  const { data } = useQuery({
    queryKey: ['recommendations', itemId],
    queryFn: () => api.get(`recommendations/${itemId}/`).then(r => r.data),
    staleTime: 60000,
  });
  const addItem = useCartStore(s => s.addItem);
  if (!data || data.length === 0) return null;
  return (
    <div className="rec-box">
      <p className="rec-title">People also ordered</p>
      {data.map(rec => (
        <div key={rec.id} className="rec-item">
          <span>{rec.name}</span>
          <button onClick={e => { e.stopPropagation(); addItem(rec); toast.success(`Added ${rec.name}`); }}>+</button>
        </div>
      ))}
    </div>
  );
}

export default function MenuPage() {
  const [searchParams] = useSearchParams();
  const tableNumber = searchParams.get('table');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('cat') || 'all');
  const cart = useCartStore();

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('categories/').then(r => r.data),
  });

  const { data: popularItems } = useQuery({
    queryKey: ['popular'],
    queryFn: () => api.get('popular/').then(r => r.data),
  });

  if (isLoading) return (
    <div className="menu-loading">
      <div className="menu-spinner" />
      <p>Loading menu...</p>
    </div>
  );

  const allItems = categories?.flatMap(c => c.items) || [];
  const displayedItems = activeCategory === 'all'
    ? allItems
    : categories?.find(c => c.slug === activeCategory)?.items || [];

  return (
    <div className="menu-page">
      <div className="menu-inner">

        {/* Header */}
        <div className="menu-topbar">
          <div>
            <h1 className="menu-title">Our Menu</h1>
            {tableNumber && <span className="menu-table-badge">📍 Table {tableNumber}</span>}
          </div>
          <p className="menu-subtitle">{allItems.length} items across {categories?.length || 0} categories</p>
        </div>

        {/* Popular strip */}
        {popularItems?.length > 0 && (
          <section className="menu-popular">
            <h2 className="menu-section-label">🔥 Popular This Week</h2>
            <div className="popular-strip">
              {popularItems.map(item => (
                <div key={item.id} className="popular-chip" onClick={() => { cart.addItem(item); toast.success(`Added ${item.name}`); }}>
                  {item.image
                    ? <img src={`http://localhost:8000${item.image}`} alt={item.name} />
                    : <div className="popular-chip-placeholder">☕</div>}
                  <div className="popular-chip-info">
                    <span className="popular-chip-name">{item.name}</span>
                    <span className="popular-chip-price">Rs. {item.price}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Category tabs */}
        <div className="menu-tabs">
          <button className={activeCategory === 'all' ? 'menu-tab active' : 'menu-tab'} onClick={() => setActiveCategory('all')}>
            All
          </button>
          {categories?.map(cat => (
            <button
              key={cat.id}
              className={activeCategory === cat.slug ? 'menu-tab active' : 'menu-tab'}
              onClick={() => setActiveCategory(cat.slug)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Items count */}
        <p className="menu-count">{displayedItems.length} item{displayedItems.length !== 1 ? 's' : ''}</p>

        {/* Grid */}
        <div className="menu-grid">
          {displayedItems.map(item => (
            <div key={item.id} className="menu-card">
              <div className="menu-card-img">
                {item.image
                  ? <img src={`http://localhost:8000${item.image}`} alt={item.name} />
                  : <div className="menu-card-placeholder">☕</div>}
              </div>
              <div className="menu-card-body">
                <div className="menu-card-top">
                  <h3 className="menu-card-name">{item.name}</h3>
                  <span className="menu-card-price">Rs. {item.price}</span>
                </div>
                {item.description && <p className="menu-card-desc">{item.description}</p>}
                <Recommendations itemId={item.id} />
                <button className="menu-add-btn" onClick={() => { cart.addItem(item); toast.success(`Added ${item.name}`); }}>
                  + Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>

        {displayedItems.length === 0 && (
          <div className="menu-empty">
            <span>🍽️</span>
            <p>No items in this category</p>
          </div>
        )}
      </div>
    </div>
  );
}
