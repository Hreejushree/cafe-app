import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import api from '../api';

const STATUS_STEPS = ['pending', 'preparing', 'ready', 'completed'];

export default function OrderStatusPage() {
  const { id } = useParams();

  const { data: order, isLoading, isError } = useQuery({
    queryKey: ['order', id],
    queryFn: () => api.get(`orders/${id}/`).then(res => res.data),
    refetchInterval: 10000,
  });

  if (isLoading) return <div className="status-page"><h2>Loading order details...</h2></div>;
  if (isError) return <div className="status-page"><h2>Order not found!</h2></div>;

  const currentStepIdx = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="status-page">
      <div className="status-card">
        <h1>Order #{order.id}</h1>
        {order.table_number && <p className="table-info">Table {order.table_number}</p>}
        
        <div className="status-stepper">
          {STATUS_STEPS.map((step, idx) => {
            let stepClass = 'step';
            if (idx < currentStepIdx) stepClass += ' completed';
            if (idx === currentStepIdx) stepClass += ' active';
            
            return (
              <div key={step} className={stepClass}>
                <div className="step-circle">{idx + 1}</div>
                <div className="step-label">{step.charAt(0).toUpperCase() + step.slice(1)}</div>
              </div>
            );
          })}
        </div>

        <div className="order-summary">
          <h3>Order Summary</h3>
          <ul className="summary-list">
            {order.items.map(item => (
              <li key={item.id}>
                <span>{item.quantity}x {item.item_name}</span>
                <span>Rs. {item.subtotal.toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className="summary-total">
            <strong>Total:</strong>
            <strong>Rs. {order.total.toFixed(2)}</strong>
          </div>
        </div>

        <div className="status-actions">
          <Link to="/menu" className="back-btn">Back to Menu</Link>
        </div>
      </div>
    </div>
  );
}
