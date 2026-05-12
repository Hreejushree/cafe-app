import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('orders');
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/admin/login');
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>Cafe Admin</h2>
        <nav>
          <button className={activeTab === 'orders' ? 'active' : ''} onClick={() => setActiveTab('orders')}>Orders</button>
          <button className={activeTab === 'menu' ? 'active' : ''} onClick={() => setActiveTab('menu')}>Menu Manager</button>
          <button className={activeTab === 'qr' ? 'active' : ''} onClick={() => setActiveTab('qr')}>QR Codes</button>
        </nav>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </aside>
      <main className="admin-content">
        {activeTab === 'orders' && <OrdersTab />}
        {activeTab === 'menu' && <MenuTab />}
        {activeTab === 'qr' && <QRTab />}
      </main>
    </div>
  );
}

function OrdersTab() {
  const queryClient = useQueryClient();
  const { data: orders, isLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => api.get('orders/').then(res => res.data),
    refetchInterval: 5000,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => api.patch(`orders/${id}/status/`, { status }),
    onSuccess: () => {
      toast.success('Status updated');
      queryClient.invalidateQueries(['admin-orders']);
    }
  });

  if (isLoading) return <div>Loading orders...</div>;

  return (
    <div className="tab-content">
      <h2>Live Orders</h2>
      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Table</th>
            <th>Status</th>
            <th>Items</th>
            <th>Total</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {orders?.map(order => (
            <tr key={order.id}>
              <td>#{order.id}</td>
              <td>{order.table_number || 'Takeaway'}</td>
              <td>
                <span className={`badge ${order.status}`}>{order.status}</span>
              </td>
              <td>{order.items.length} items</td>
              <td>Rs. {order.total.toFixed(2)}</td>
              <td>
                <select 
                  value={order.status}
                  onChange={(e) => updateStatus.mutate({ id: order.id, status: e.target.value })}
                  disabled={updateStatus.isPending}
                >
                  <option value="pending">Pending</option>
                  <option value="preparing">Preparing</option>
                  <option value="ready">Ready</option>
                  <option value="completed">Completed</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MenuTab() {
  const queryClient = useQueryClient();
  const { data: items } = useQuery({
    queryKey: ['admin-menu'],
    queryFn: () => api.get('admin/menu/').then(res => res.data)
  });

  const deleteItem = useMutation({
    mutationFn: (id) => api.delete(`admin/menu/${id}/`),
    onSuccess: () => {
      toast.success('Item deleted');
      queryClient.invalidateQueries(['admin-menu']);
    }
  });

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2>Menu Manager</h2>
      </div>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Available</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items?.map(item => (
            <tr key={item.id}>
              <td>
                {item.image ? <img src={`http://localhost:8000${item.image}`} alt={item.name} className="mini-thumb" /> : '-'}
              </td>
              <td>{item.name}</td>
              <td>{item.category_name}</td>
              <td>Rs. {item.price}</td>
              <td>{item.is_available ? 'Yes' : 'No'}</td>
              <td>
                <button className="delete-btn" onClick={() => {
                  if(confirm('Are you sure?')) deleteItem.mutate(item.id)
                }}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function QRTab() {
  const [tableNumber, setTableNumber] = useState('');
  const [qrUrl, setQrUrl] = useState(null);

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!tableNumber) return;
    setQrUrl(`http://localhost:8000/api/qr/${tableNumber}/`);
  };

  return (
    <div className="tab-content qr-tab">
      <h2>Generate QR Code</h2>
      <form onSubmit={handleGenerate} className="qr-form">
        <label>Table Number:</label>
        <input 
          type="number" 
          value={tableNumber}
          onChange={(e) => setTableNumber(e.target.value)}
          min="1"
          required 
        />
        <button type="submit">Generate QR</button>
      </form>
      
      {qrUrl && (
        <div className="qr-result">
          <img src={qrUrl} alt={`QR Code for Table ${tableNumber}`} />
          <p>Scan to view menu for Table {tableNumber}</p>
          <a href={qrUrl} download={`table-${tableNumber}-qr.png`} className="download-btn">
            Download PNG
          </a>
        </div>
      )}
    </div>
  );
}
