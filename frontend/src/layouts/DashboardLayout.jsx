import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DashboardLayout = () => {
  const { user, logout } = useAuth();

  const getNavLinks = () => {
    switch (user?.role) {
      case 'seller':
        return [
          { to: '/seller', label: 'Dashboard' },
          { to: '/seller/products', label: 'Products' },
          { to: '/seller/orders', label: 'Orders' },
          { to: '/seller/profile', label: 'Profile' }
        ];
      case 'workshop':
        return [
          { to: '/workshop', label: 'Dashboard' },
          { to: '/workshop/services', label: 'Services' },
          { to: '/workshop/bookings', label: 'Bookings' },
          { to: '/workshop/profile', label: 'Profile' }
        ];
      case 'driver':
        return [
          { to: '/driver', label: 'Dashboard' },
          { to: '/driver/transports', label: 'Transports' },
          { to: '/driver/profile', label: 'Profile' }
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <div className="dashboard-layout" style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{
        width: '250px',
        backgroundColor: '#1a1a2e',
        color: 'white',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: '100vh'
      }}>
        <div>
          <h2 style={{ marginBottom: '30px', fontSize: '20px' }}>
            {user?.role?.toUpperCase()} Panel
          </h2>
          <nav>
            {navLinks.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                style={({ isActive }) => ({
                  display: 'block',
                  padding: '12px 16px',
                  marginBottom: '5px',
                  borderRadius: '8px',
                  color: 'white',
                  backgroundColor: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                  transition: 'background-color 0.2s'
                })}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <button
          onClick={logout}
          style={{
            padding: '12px',
            backgroundColor: '#e74c3c',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          Logout
        </button>
      </aside>
      <main style={{ flex: 1, padding: '30px', backgroundColor: '#f5f7fa' }}>
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;