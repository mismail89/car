import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const DriverDashboard = () => {
  const [stats, setStats] = useState({
    total_transports: 0,
    pending_transports: 0,
    completed_transports: 0,
    earnings: 0
  });
  const [recentTransports, setRecentTransports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, transportsRes] = await Promise.all([
        api.get('/driver/stats'),
        api.get('/transport', { params: { limit: 5 } })
      ]);
      setStats(statsRes.data.stats);
      setRecentTransports(transportsRes.data.requests || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading dashboard...</p>;

  const statCards = [
    { label: 'Total Transports', value: stats.total_transports, icon: '🚗', color: '#007bff' },
    { label: 'Pending', value: stats.pending_transports, icon: '⏳', color: '#ffc107' },
    { label: 'Completed', value: stats.completed_transports, icon: '✅', color: '#28a745' },
    { label: 'Earnings', value: `$${stats.earnings?.toFixed(2) || '0.00'}`, icon: '💰', color: '#17a2b8' }
  ];

  return (
    <div>
      <h1 style={{ marginBottom: '8px' }}>Driver Dashboard</h1>
      <p style={{ color: '#666', marginBottom: '24px' }}>Manage your transport requests</p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
        gap: '16px',
        marginBottom: '30px'
      }}>
        {statCards.map((stat, index) => (
          <div
            key={index}
            style={{
              backgroundColor: 'white',
              padding: '16px',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              textAlign: 'center'
            }}
          >
            <div style={{ fontSize: '28px' }}>{stat.icon}</div>
            <div style={{ fontSize: '22px', fontWeight: '700', color: stat.color }}>
              {stat.value}
            </div>
            <div style={{ color: '#666', fontSize: '14px' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px' }}>
          <h3>Recent Transports</h3>
          {recentTransports.length === 0 ? (
            <p style={{ color: '#666', marginTop: '12px' }}>No transport requests yet</p>
          ) : (
            recentTransports.map((transport) => (
              <div
                key={transport.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  borderBottom: '1px solid #eee'
                }}
              >
                <div>
                  <p style={{ fontWeight: '500' }}>
                    {transport.user?.name || 'Customer'}
                  </p>
                  <p style={{ color: '#666', fontSize: '14px' }}>
                    {transport.pickup_location} → {transport.destination_location}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{
                    display: 'inline-block',
                    padding: '2px 10px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    backgroundColor: transport.status === 'pending' ? '#ffc107' :
                      transport.status === 'delivered' ? '#28a745' :
                        transport.status === 'cancelled' ? '#dc3545' : '#6c757d',
                    color: 'white'
                  }}>
                    {transport.status}
                  </span>
                  {transport.price && (
                    <p style={{ fontWeight: '600', marginTop: '4px' }}>${transport.price}</p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px' }}>
          <h3>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
            <Link to="/driver/transports">
              <button style={{
                width: '100%',
                padding: '10px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                📋 View Transports
              </button>
            </Link>
            <Link to="/driver/profile">
              <button style={{
                width: '100%',
                padding: '10px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                👤 Update Profile
              </button>
            </Link>
          </div>
          <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
            <p><strong>Status:</strong> {stats.is_available ? '🟢 Available' : '🔴 Unavailable'}</p>
            <button
              onClick={async () => {
                try {
                  await api.put('/driver/availability', { is_available: !stats.is_available });
                  fetchDashboardData();
                } catch (error) {
                  alert('Failed to update availability');
                }
              }}
              style={{
                marginTop: '8px',
                padding: '6px 16px',
                backgroundColor: stats.is_available ? '#dc3545' : '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              {stats.is_available ? 'Go Offline' : 'Go Online'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;