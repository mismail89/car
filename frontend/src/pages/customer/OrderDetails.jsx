import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';

const OrderDetails = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const response = await api.get(`/orders/${id}`);
      setOrder(response.data.order);
    } catch (error) {
      console.error('Error fetching order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this order?')) return;

    try {
      await api.put(`/orders/${id}/cancel`);
      fetchOrder();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to cancel order');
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

  if (loading) return <p>Loading order...</p>;
  if (!order) return <p>Order not found</p>;

  return (
    <div>
      <Link to="/orders" style={{ color: '#007bff', marginBottom: '20px', display: 'inline-block' }}>
        ← Back to Orders
      </Link>

      <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h2>Order #{order.order_number}</h2>
            <p style={{ color: '#666' }}>
              Placed on {new Date(order.created_at).toLocaleDateString()}
            </p>
          </div>
          <span style={{
            padding: '6px 16px',
            backgroundColor: getStatusColor(order.status),
            color: 'white',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: '600',
            textTransform: 'capitalize'
          }}>
            {order.status}
          </span>
        </div>

        {/* Order Items */}
        <div style={{ marginBottom: '24px' }}>
          <h3>Items</h3>
          {order.items?.map((item, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '12px 0',
                borderBottom: '1px solid #eee'
              }}
            >
              <div>
                <Link to={`/products/${item.product_id}`} style={{ fontWeight: '500' }}>
                  {item.product?.name || 'Product'}
                </Link>
                <p style={{ color: '#666', fontSize: '14px' }}>
                  Quantity: {item.quantity}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span>${item.price} × {item.quantity}</span>
                <p style={{ fontWeight: '600' }}>${item.total}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Shipping */}
        <div style={{ marginBottom: '24px' }}>
          <h3>Shipping Address</h3>
          <div style={{ backgroundColor: '#f8f9fa', padding: '16px', borderRadius: '8px' }}>
            <p>{order.shipping_address?.address}</p>
            <p>{order.shipping_address?.city}, {order.shipping_address?.state} {order.shipping_address?.zip}</p>
            <p>{order.shipping_address?.country}</p>
          </div>
        </div>

        {/* Summary */}
        <div style={{ borderTop: '2px solid #eee', paddingTop: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '600' }}>
            <span>Total</span>
            <span>${order.total_amount}</span>
          </div>
          <p style={{ color: '#666', fontSize: '14px', marginTop: '4px' }}>
            Payment: {order.payment_method || 'N/A'} • Status: {order.payment_status || 'pending'}
          </p>
        </div>

        {/* Actions */}
        {(order.status === 'pending' || order.status === 'confirmed') && (
          <button
            onClick={handleCancel}
            style={{
              marginTop: '20px',
              padding: '10px 24px',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            Cancel Order
          </button>
        )}
      </div>
    </div>
  );
};

export default OrderDetails;