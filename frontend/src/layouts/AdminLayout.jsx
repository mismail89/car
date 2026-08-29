import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminLayout = () => {
  const { logout } = useAuth();

  const navLinks = [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/products', label: 'Products' },
    { to: '/admin/orders', label: 'Orders' },
    { to: '/admin/workshops', label: 'Workshops' },
    { to: '/admin/drivers', label: 'Drivers' },
    { to: '/admin/transport', label: 'Transport' },
    { to: '/admin/reports', label: 'Reports' }
  ];

  return (
    <div className="admin-layout" style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{
        width: '250px',
        backgroundColor: '#0d1b2a',
        color: 'white',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: '100vh'
      }}>
        <div>
          <h2 style={{ marginBottom: '30px', fontSize: '20px' }}>⚡ Admin</h2>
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

export default AdminLayout;