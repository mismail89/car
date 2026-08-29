import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const DriverTransport = () => {
  const [transports, setTransports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchTransports();
  }, [filter]);

  const fetchTransports = async () => {
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const response = await api.get('/transport', { params });
      setTransports(response.data.requests || []);
    } catch (error) {
      console.error('Error fetching transports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/transport/${id}/status`, { status });
      fetchTransports();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update transport status');
    }
  };

  const handleAccept = async (id) => {
    if (!confirm('Accept this transport request?')) return;
    await handleStatusUpdate(id, 'accepted');
  };

  const handlePickup = async (id) => {
    await handleStatusUpdate(id, 'picked_up');
  };

  const handleDeliver = async (id) => {
    if (!confirm('Confirm delivery of the vehicle?')) return;
    await handleStatusUpdate(id, 'delivered');
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ffc107',
      assigned: '#17a2b8',
      accepted: '#6c757d',
      picked_up: '#007bff',
      in_transit: '#6c757d',
      delivered: '#28a745',
      cancelled: '#dc3545'
    };
    return colors[status] || '#6c757d';
  };

  if (loading) return <p>Loading transports...</p>;

  const statusOptions = ['all', 'pending', 'assigned', 'accepted', 'picked_up', 'in_transit', 'delivered', 'cancelled'];

  return (
    <div>
      <h1 style={{ marginBottom: '24px' }}>My Transports</h1>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {statusOptions.map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            style={{
              padding: '6px 16px',
              backgroundColor: filter === status ? '#007bff' : '#f0f0f0',
              color: filter === status ? 'white' : '#333',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '14px',
              textTransform: 'capitalize'
            }}
          >
            {status}
          </button>
        ))}
      </div>

      {transports.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', backgroundColor: 'white', borderRadius: '12px' }}>
          <p style={{ color: '#666' }}>No transport requests found</p>
        </div>
      ) : (
        <div style={{ overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '8px' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa' }}>
                <th style={{ padding: '12px', textAlign: 'left' }}>Customer</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Pickup → Destination</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {transports.map((transport) => (
                <tr key={transport.id} style={{ borderTop: '1px solid #eee' }}>
                  <td style={{ padding: '12px' }}>{transport.user?.name || 'N/A'}</td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ fontSize: '14px' }}>
                      <div>{transport.pickup_location}</div>
                      <div style={{ color: '#666' }}>↓</div>
                      <div>{transport.destination_location}</div>
                    </div>
                  </td>
                  <td style={{ padding: '12px' }}>
                    {new Date(transport.date).toLocaleDateString()}
                    {transport.time && ` at ${transport.time}`}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 10px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      backgroundColor: getStatusColor(transport.status),
                      color: 'white',
                      textTransform: 'capitalize'
                    }}>
                      {transport.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {transport.status === 'pending' && (
                        <button
                          onClick={() => handleAccept(transport.id)}
                          style={{
                            padding: '4px 12px',
                            backgroundColor: '#28a745',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Accept
                        </button>
                      )}
                      {transport.status === 'accepted' && (
                        <button
                          onClick={() => handlePickup(transport.id)}
                          style={{
                            padding: '4px 12px',
                            backgroundColor: '#007bff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Pickup
                        </button>
                      )}
                      {transport.status === 'picked_up' && (
                        <button
                          onClick={() => handleDeliver(transport.id)}
                          style={{
                            padding: '4px 12px',
                            backgroundColor: '#28a745',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Deliver
                        </button>
                      )}
                      {transport.status === 'in_transit' && (
                        <button
                          onClick={() => handleDeliver(transport.id)}
                          style={{
                            padding: '4px 12px',
                            backgroundColor: '#28a745',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Complete Delivery
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default DriverTransport;