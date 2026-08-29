import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import adminApi from '../../services/adminApi';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total_users: 0,
    total_sellers: 0,
    total_workshops: 0,
    total_drivers: 0,
    total_products: 0,
    total_orders: 0,
    total_bookings: 0,
    total_transports: 0,
    pending_orders: 0,
    pending_bookings: 0,
    pending_transports: 0,
    total_revenue: 0,
    pending_sellers: 0,
    pending_workshops: 0,
    pending_drivers: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/auth/saudi/albaha/login');
      return;
    }
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [profileRes, statsRes, activitiesRes] = await Promise.all([
        adminApi.get('/admin/auth/profile'),
        adminApi.get('/admin/dashboard/stats'),
        adminApi.get('/admin/dashboard/activities')
      ]);

      setAdmin(profileRes.data.admin);
      setStats(statsRes.data.stats);
      setRecentActivities(activitiesRes.data.activities || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      if (error.response?.status === 401) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('admin');
        navigate('/admin/auth/saudi/albaha/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    navigate('/admin/auth/saudi/albaha/login');
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#f7fafc'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '4px solid #e2e8f0',
            borderTop: '4px solid #3a7bd5',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
            margin: '0 auto 16px'
          }} />
          <p style={{ color: '#718096' }}>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const statCards = [
    { icon: '👤', label: 'Total Users', value: stats.total_users, color: '#3a7bd5', link: '/admin/dashboard/users' },
    { icon: '🏪', label: 'Sellers', value: stats.total_sellers, color: '#38a169', link: '/admin/dashboard/users?role=seller' },
    { icon: '🔧', label: 'Workshops', value: stats.total_workshops, color: '#d69e2e', link: '/admin/dashboard/workshops' },
    { icon: '🚚', label: 'Drivers', value: stats.total_drivers, color: '#9f7aea', link: '/admin/dashboard/drivers' },
    { icon: '📦', label: 'Products', value: stats.total_products, color: '#ed64a6', link: '/admin/dashboard/products' },
    { icon: '🛒', label: 'Orders', value: stats.total_orders, color: '#4299e1', link: '/admin/dashboard/orders' },
    { icon: '📋', label: 'Bookings', value: stats.total_bookings, color: '#48bb78', link: '/admin/dashboard/bookings' },
    { icon: '🚗', label: 'Transports', value: stats.total_transports, color: '#ed8936', link: '/admin/dashboard/transport' }
  ];

  const pendingCards = [
    { icon: '⏳', label: 'Pending Orders', value: stats.pending_orders, color: '#ecc94b', link: '/admin/dashboard/orders?status=pending' },
    { icon: '⏳', label: 'Pending Bookings', value: stats.pending_bookings, color: '#48bb78', link: '/admin/dashboard/bookings?status=pending' },
    { icon: '⏳', label: 'Pending Transports', value: stats.pending_transports, color: '#ed8936', link: '/admin/dashboard/transport?status=pending' },
    { icon: '⏳', label: 'Pending Sellers', value: stats.pending_sellers || 0, color: '#38a169', link: '/admin/dashboard/users?status=pending' }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f7fafc',
      padding: '20px'
    }}>
      {/* Header */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <h1 style={{ fontSize: '24px', margin: 0 }}>
            👋 Welcome back, {admin?.name}
          </h1>
          <p style={{ color: '#718096', margin: '4px 0 0' }}>
            {admin?.role} • Last login: {admin?.last_login ? new Date(admin.last_login).toLocaleString() : 'First time'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Link to="/admin/dashboard/users">
            <button style={{
              padding: '8px 16px',
              backgroundColor: '#3a7bd5',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}>
              👤 Manage Users
            </button>
          </Link>
          <button
            onClick={() => setShowLogoutModal(true)}
            style={{
              padding: '8px 20px',
              backgroundColor: '#fc8181',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            🚪 Logout
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        {statCards.map((stat, index) => (
          <Link to={stat.link} key={index} style={{ textDecoration: 'none' }}>
            <div style={{
              backgroundColor: 'white',
              padding: '16px',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              textAlign: 'center',
              transition: 'transform 0.2s, box-shadow 0.2s',
              cursor: 'pointer'
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
              }}
            >
              <div style={{ fontSize: '28px' }}>{stat.icon}</div>
              <div style={{ fontSize: '22px', fontWeight: '700', color: stat.color }}>
                {stat.value}
              </div>
              <div style={{ color: '#718096', fontSize: '14px' }}>{stat.label}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Pending Items */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>⏳ Pending Approvals</h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '16px'
        }}>
          {pendingCards.map((item, index) => (
            <Link to={item.link} key={index} style={{ textDecoration: 'none' }}>
              <div style={{
                backgroundColor: 'white',
                padding: '16px',
                borderRadius: '12px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                textAlign: 'center',
                borderLeft: `4px solid ${item.color}`,
                transition: 'transform 0.2s',
                cursor: 'pointer'
              }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(4px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}
              >
                <div style={{ fontSize: '24px' }}>{item.icon}</div>
                <div style={{ fontSize: '20px', fontWeight: '700', color: item.color }}>
                  {item.value}
                </div>
                <div style={{ color: '#718096', fontSize: '14px' }}>{item.label}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Revenue and Quick Actions */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '20px',
        marginBottom: '24px'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>💰 Revenue Overview</h2>
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <div style={{ fontSize: '48px', fontWeight: '700', color: '#38a169' }}>
              ${stats.total_revenue?.toFixed(2) || '0.00'}
            </div>
            <p style={{ color: '#718096', marginTop: '8px' }}>Total Platform Revenue</p>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: '12px',
              marginTop: '16px'
            }}>
              <div style={{ backgroundColor: '#f7fafc', padding: '12px', borderRadius: '8px' }}>
                <div style={{ fontSize: '14px', color: '#718096' }}>Orders</div>
                <div style={{ fontSize: '20px', fontWeight: '600', color: '#4299e1' }}>
                  {stats.total_orders || 0}
                </div>
              </div>
              <div style={{ backgroundColor: '#f7fafc', padding: '12px', borderRadius: '8px' }}>
                <div style={{ fontSize: '14px', color: '#718096' }}>Bookings</div>
                <div style={{ fontSize: '20px', fontWeight: '600', color: '#48bb78' }}>
                  {stats.total_bookings || 0}
                </div>
              </div>
              <div style={{ backgroundColor: '#f7fafc', padding: '12px', borderRadius: '8px' }}>
                <div style={{ fontSize: '14px', color: '#718096' }}>Transports</div>
                <div style={{ fontSize: '20px', fontWeight: '600', color: '#ed8936' }}>
                  {stats.total_transports || 0}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>⚡ Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Link to="/admin/dashboard/users">
              <button style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#3a7bd5',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '500'
              }}>
                👤 Manage Users
              </button>
            </Link>
            <Link to="/admin/dashboard/products">
              <button style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#ed64a6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '500'
              }}>
                📦 Manage Products
              </button>
            </Link>
            <Link to="/admin/dashboard/orders">
              <button style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#4299e1',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '500'
              }}>
                🛒 Manage Orders
              </button>
            </Link>
            <Link to="/admin/dashboard/workshops">
              <button style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#d69e2e',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '500'
              }}>
                🔧 Manage Workshops
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div style={{
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
      }}>
        <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>📋 Recent Activities</h2>
        {recentActivities.length === 0 ? (
          <p style={{ color: '#718096', textAlign: 'center', padding: '20px' }}>
            No recent activities
          </p>
        ) : (
          <div style={{ maxHeight: '300px', overflow: 'auto' }}>
            {recentActivities.map((activity, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10px 0',
                  borderBottom: index < recentActivities.length - 1 ? '1px solid #e2e8f0' : 'none'
                }}
              >
                <div>
                  <span style={{ fontWeight: '500' }}>{activity.action}</span>
                  {activity.details && (
                    <span style={{ color: '#718096', fontSize: '14px', marginLeft: '8px' }}>
                      {activity.details}
                    </span>
                  )}
                </div>
                <span style={{ color: '#a0aec0', fontSize: '12px' }}>
                  {activity.time ? new Date(activity.time).toLocaleString() : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Logout Modal */}
      {showLogoutModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }} onClick={() => setShowLogoutModal(false)}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '32px',
            maxWidth: '400px',
            width: '100%',
            textAlign: 'center'
          }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🚪</div>
            <h2 style={{ marginBottom: '8px' }}>Confirm Logout</h2>
            <p style={{ color: '#718096', marginBottom: '24px' }}>
              Are you sure you want to logout?
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={() => setShowLogoutModal(false)}
                style={{
                  padding: '10px 24px',
                  backgroundColor: '#e2e8f0',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                style={{
                  padding: '10px 24px',
                  backgroundColor: '#fc8181',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default AdminDashboard;