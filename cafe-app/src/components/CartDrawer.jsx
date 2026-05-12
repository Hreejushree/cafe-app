import { useMutation } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';
import { useCartStore } from '../store/cartStore';
import './CartDrawer.css';

export default function CartDrawer({ isOpen, onClose }) {
  const [searchParams] = useSearchParams();
  const tableNumber = searchParams.get('table');
  const navigate = useNavigate();
  const cart = useCartStore();

  const orderMutation = useMutation({
    mutationFn: (orderData) => api.post('orders/', orderData),
    onSuccess: (res) => {
      cart.clearCart();
      toast.success('Order placed successfully!');
      onClose();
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

  const total = cart.items.reduce(
    (sum, item) => sum + parseFloat(item.price) * item.quantity, 0
  );

  return (
    <>
      {/* Overlay */}
      <div
        className={`cart-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
      />

      {/* Drawer */}
      <aside className={`cart-drawer ${isOpen ? 'open' : ''}`} id="cart-drawer">
        {/* Drawer header */}
        <div className="drawer-header">
          <h2 className="drawer-title">
            🛒 Your Cart
            {tableNumber && <span className="drawer-table-badge">Table {tableNumber}</span>}
          </h2>
          <button className="drawer-close" onClick={onClose} aria-label="Close cart">
            ✕
          </button>
        </div>

        {/* Cart items */}
        <div className="drawer-body">
          {cart.items.length === 0 ? (
            <div className="drawer-empty">
              <span className="empty-icon">🍽️</span>
              <p>Your cart is empty</p>
              <span className="empty-hint">Add items from the menu to get started</span>
            </div>
          ) : (
            <ul className="drawer-items">
              {cart.items.map(item => (
                <li key={item.id} className="drawer-item">
                  <div className="drawer-item-info">
                    <h4 className="drawer-item-name">{item.name}</h4>
                    <span className="drawer-item-price">Rs. {item.price}</span>
                  </div>
                  <div className="drawer-item-controls">
                    <button
                      className="qty-btn"
                      onClick={() => cart.updateQuantity(item.id, item.quantity - 1)}
                    >−</button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      className="qty-btn"
                      onClick={() => cart.updateQuantity(item.id, item.quantity + 1)}
                    >+</button>
                  </div>
                  <span className="drawer-item-subtotal">
                    Rs. {(parseFloat(item.price) * item.quantity).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer / checkout */}
        {cart.items.length > 0 && (
          <div className="drawer-footer">
            <div className="drawer-total">
              <span>Total</span>
              <span className="drawer-total-amount">Rs. {total.toFixed(2)}</span>
            </div>
            <button
              className="drawer-checkout-btn"
              onClick={handlePlaceOrder}
              disabled={orderMutation.isPending}
              id="drawer-place-order"
            >
              {orderMutation.isPending ? (
                <span className="drawer-spinner"></span>
              ) : (
                <>Place Order <span className="drawer-arrow">→</span></>
              )}
            </button>
            <button className="drawer-clear-btn" onClick={() => cart.clearCart()}>
              Clear Cart
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
