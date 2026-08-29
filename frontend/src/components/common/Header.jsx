import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Header = () => {
  const { user, logout } = useAuth();
  const { getItemCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return null;
    switch (user.role) {
      case 'admin': return '/admin';
      case 'seller': return '/seller';
      case 'workshop': return '/workshop';
      case 'driver': return '/driver';
      default: return null;
    }
  };

  return (
    <header style={{
      backgroundColor: '#1a1a2e',
      color: 'white',
      padding: '16px 0',
      position: 'sticky',
      top: 0,
      zIndex: 1000
    }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/" style={{ fontSize: '24px', fontWeight: '700', color: 'white' }}>
          🚗 AutoHub
        </Link>

        <nav style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <Link to="/products" style={{ color: 'white', opacity: 0.8, transition: 'opacity 0.2s' }}
            onMouseEnter={(e) => e.target.style.opacity = '1'}
            onMouseLeave={(e) => e.target.style.opacity = '0.8'}>
            Parts
          </Link>
          <Link to="/workshop-booking" style={{ color: 'white', opacity: 0.8, transition: 'opacity 0.2s' }}
            onMouseEnter={(e) => e.target.style.opacity = '1'}
            onMouseLeave={(e) => e.target.style.opacity = '0.8'}>
            Workshops
          </Link>
          <Link to="/transport-request" style={{ color: 'white', opacity: 0.8, transition: 'opacity 0.2s' }}
            onMouseEnter={(e) => e.target.style.opacity = '1'}
            onMouseLeave={(e) => e.target.style.opacity = '0.8'}>
            Transport
          </Link>

          {user ? (
            <>
              <Link to="/orders" style={{ color: 'white', opacity: 0.8, transition: 'opacity 0.2s' }}
                onMouseEnter={(e) => e.target.style.opacity = '1'}
                onMouseLeave={(e) => e.target.style.opacity = '0.8'}>
                Orders
              </Link>
              <Link to="/cart" style={{ position: 'relative', color: 'white', opacity: 0.8, transition: 'opacity 0.2s' }}
                onMouseEnter={(e) => e.target.style.opacity = '1'}
                onMouseLeave={(e) => e.target.style.opacity = '0.8'}>
                🛒
                {getItemCount() > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '-8px',
                    right: '-12px',
                    backgroundColor: '#dc3545',
                    color: 'white',
                    borderRadius: '50%',
                    padding: '2px 8px',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}>
                    {getItemCount()}
                  </span>
                )}
              </Link>
              {getDashboardLink() && (
                <Link to={getDashboardLink()} style={{
                  padding: '6px 16px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '500'
                }}>
                  Dashboard
                </Link>
              )}
              <Link to="/profile" style={{ color: 'white', opacity: 0.8, transition: 'opacity 0.2s' }}
                onMouseEnter={(e) => e.target.style.opacity = '1'}
                onMouseLeave={(e) => e.target.style.opacity = '0.8'}>
                👤 {user.name?.split(' ')[0]}
              </Link>
              <button onClick={handleLogout} style={{
                padding: '6px 16px',
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '20px',
                cursor: 'pointer',
                fontSize: '14px'
              }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{
                padding: '6px 20px',
                backgroundColor: 'transparent',
                color: 'white',
                border: '1px solid white',
                borderRadius: '20px',
                transition: 'background-color 0.2s'
              }}
                onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.1)'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}>
                Login
              </Link>
              <Link to="/register" style={{
                padding: '6px 20px',
                backgroundColor: '#007bff',
                color: 'white',
                borderRadius: '20px',
                transition: 'background-color 0.2s'
              }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#0056b3'}>
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;