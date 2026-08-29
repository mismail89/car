import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(response.data.orders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ffc107',
      confirmed: '#17a2b8',
      preparing: '#6c757d',
      shipped: '#007bff',
      delivered: '#28a745',
      cancelled: '#dc3545',
      returned: '#fd7e14'
    };
    return colors[status] || '#6c757d';
  };

  if (loading) return <p>Loading orders...</p>;

  return (
    <div>
      <h1 style={{ marginBottom: '24px' }}>My Orders</h1>

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', backgroundColor: 'white', borderRadius: '12px' }}>
          <p style={{ color: '#666' }}>No orders yet</p>
          <Link to="/products">
            <button style={{
              padding: '10px 24px',
              marginTop: '12px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}>
              Start Shopping
            </button>
          </Link>
        </div>
      ) : (
        orders.map((order) => (
          <Link to={`/orders/${order.id}`} key={order.id} style={{ textDecoration: 'none' }}>
            <div style={{
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '12px',
              marginBottom: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
              transition: 'box-shadow 0.2s'
            }}
              onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.12)'}
              onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'}
            >
              <div>
                <strong>Order #{order.order_number}</strong>
                <p style={{ color: '#666', fontSize: '14px' }}>
                  {new Date(order.created_at).toLocaleDateString()}
                </p>
                <p style={{ fontSize: '14px' }}>
                  {order.items?.length || 0} items
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{
                  display: 'inline-block',
                  padding: '4px 12px',
                  backgroundColor: getStatusColor(order.status),
                  color: 'white',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '600',
                  textTransform: 'capitalize'
                }}>
                  {order.status}
                </span>
                <p style={{ fontWeight: '600', marginTop: '8px', color: '#007bff' }}>
                  ${order.total_amount}
                </p>
              </div>
            </div>
          </Link>
        ))
      )}
    </div>
  );
};

export default Orders;