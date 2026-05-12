import { useQuery, useMutation } from '@tanstack/react-query';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';
import { useCartStore } from '../store/cartStore';

function Recommendations({ itemId }) {
  const { data: recommendations } = useQuery({
    queryKey: ['recommendations', itemId],
    queryFn: () => api.get(`recommendations/${itemId}/`).then(res => res.data),
    staleTime: 60000,
  });

  const addItem = useCartStore(state => state.addItem);

  if (!recommendations || recommendations.length === 0) return null;

  return (
    <div className="recommendations-box">
      <p className="recommendations-title">People also ordered:</p>
      <div className="recommendations-list">
        {recommendations.map(rec => (
          <div key={rec.id} className="recommendation-item">
            <span>{rec.name}</span>
            <button onClick={(e) => {
              e.stopPropagation();
              addItem(rec);
              toast.success(`Added ${rec.name} to cart`);
            }}>+</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CartPage() {
  const [searchParams] = useSearchParams();
  const tableNumber = searchParams.get('table');
  const navigate = useNavigate();
  const cart = useCartStore();

  const orderMutation = useMutation({
    mutationFn: (orderData) => api.post('orders/', orderData),
    onSuccess: (res) => {
      cart.clearCart();
      toast.success('Order placed successfully!');
      navigate(`/order-status/${res.data.id}`);
    },
    onError: () => {
      toast.error('Failed to place order.');
    }
  });

  const handlePlaceOrder = () => {
    if (cart.items.length === 0) {
      toast.error('Your cart is empty!');
      return;
    }
    const orderData = {
      table_number: tableNumber ? parseInt(tableNumber) : null,
      items: cart.items.map(item => ({
        menu_item: item.id,
        quantity: item.quantity
      }))
    };
    orderMutation.mutate(orderData);
  };

  return (
    <div className="cart-page">
      <div className="cart-container">
        <header className="cart-header">
          <h1>Your Cart {tableNumber && <span className="table-badge">Table {tableNumber}</span>}</h1>
          <Link to={`/menu${tableNumber ? `?table=${tableNumber}` : ''}`} className="back-btn">Back to Menu</Link>
        </header>

        <div className="cart-content">
          <div className="cart-items-section">
            {cart.items.length === 0 ? (
              <p className="empty-cart">Your cart is currently empty. <Link to="/menu">Go back to menu</Link></p>
            ) : (
              <div className="cart-items-list">
                {cart.items.map(item => (
                  <div key={item.id} className="cart-item-full">
                    <div className="cart-item-info">
                      <h3>{item.name}</h3>
                      <p>Rs. {item.price}</p>
                    </div>
                    <div className="cart-item-actions">
                      <button onClick={() => cart.updateQuantity(item.id, item.quantity - 1)}>-</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => cart.updateQuantity(item.id, item.quantity + 1)}>+</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="cart-summary-section">
            {cart.items.length > 0 && (
              <div className="cart-recommendations-wrapper">
                <Recommendations itemId={cart.items[cart.items.length - 1].id} />
              </div>
            )}
            
            <div className="cart-summary-card">
              <h3>Order Summary</h3>
              <div className="total">
                <span>Total:</span>
                <span>Rs. {cart.cartTotal.toFixed(2)}</span>
              </div>
              <button 
                className="place-order-btn" 
                onClick={handlePlaceOrder}
                disabled={cart.items.length === 0 || orderMutation.isPending}
              >
                {orderMutation.isPending ? 'Placing Order...' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
