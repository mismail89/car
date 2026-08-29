import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const WorkshopDashboard = () => {
  const [stats, setStats] = useState({
    total_bookings: 0,
    pending_bookings: 0,
    completed_services: 0,
    revenue: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, bookingsRes] = await Promise.all([
        api.get('/workshop/stats'),
        api.get('/workshops/bookings', { params: { limit: 5 } })
      ]);
      setStats(statsRes.data.stats);
      setRecentBookings(bookingsRes.data.bookings || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading dashboard...</p>;

  const statCards = [
    { label: 'Total Bookings', value: stats.total_bookings, icon: '📋', color: '#007bff' },
    { label: 'Pending', value: stats.pending_bookings, icon: '⏳', color: '#ffc107' },
    { label: 'Completed Services', value: stats.completed_services, icon: '✅', color: '#28a745' },
    { label: 'Revenue', value: `$${stats.revenue?.toFixed(2) || '0.00'}`, icon: '💰', color: '#17a2b8' }
  ];

  return (
    <div>
      <h1 style={{ marginBottom: '8px' }}>Workshop Dashboard</h1>
      <p style={{ color: '#666', marginBottom: '24px' }}>Manage your workshop services and bookings</p>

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
          <h3>Recent Bookings</h3>
          {recentBookings.length === 0 ? (
            <p style={{ color: '#666', marginTop: '12px' }}>No bookings yet</p>
          ) : (
            recentBookings.map((booking) => (
              <div
                key={booking.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  borderBottom: '1px solid #eee'
                }}
              >
                <div>
                  <p style={{ fontWeight: '500' }}>
                    {booking.user?.name || 'Customer'} - {booking.service?.name || 'Service'}
                  </p>
                  <p style={{ color: '#666', fontSize: '14px' }}>
                    {new Date(booking.date).toLocaleDateString()} at {booking.time}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{
                    display: 'inline-block',
                    padding: '2px 10px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    backgroundColor: booking.status === 'pending' ? '#ffc107' :
                      booking.status === 'completed' ? '#28a745' :
                        booking.status === 'cancelled' ? '#dc3545' : '#6c757d',
                    color: 'white'
                  }}>
                    {booking.status}
                  </span>
                  <p style={{ fontWeight: '600', marginTop: '4px' }}>${booking.total_price}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px' }}>
          <h3>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
            <Link to="/workshop/services/new">
              <button style={{
                width: '100%',
                padding: '10px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                ➕ Add Service
              </button>
            </Link>
            <Link to="/workshop/services">
              <button style={{
                width: '100%',
                padding: '10px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                🔧 Manage Services
              </button>
            </Link>
            <Link to="/workshop/bookings">
              <button style={{
                width: '100%',
                padding: '10px',
                backgroundColor: '#17a2b8',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                📋 View Bookings
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkshopDashboard;