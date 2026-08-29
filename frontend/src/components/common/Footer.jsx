import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer style={{
      backgroundColor: '#1a1a2e',
      color: 'rgba(255,255,255,0.7)',
      padding: '40px 0',
      marginTop: '40px'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '30px'
        }}>
          <div>
            <h3 style={{ color: 'white', marginBottom: '12px' }}>AutoHub</h3>
            <p style={{ fontSize: '14px', lineHeight: '1.6' }}>
              Your complete automotive marketplace for spare parts, workshops, and vehicle transport.
            </p>
          </div>
          <div>
            <h4 style={{ color: 'white', marginBottom: '12px' }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', padding: 0, fontSize: '14px', lineHeight: '2' }}>
              <li><Link to="/products" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none' }}>Spare Parts</Link></li>
              <li><Link to="/workshop-booking" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none' }}>Workshops</Link></li>
              <li><Link to="/transport-request" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none' }}>Transport</Link></li>
            </ul>
          </div>
          <div>
            <h4 style={{ color: 'white', marginBottom: '12px' }}>Account</h4>
            <ul style={{ listStyle: 'none', padding: 0, fontSize: '14px', lineHeight: '2' }}>
              <li><Link to="/login" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none' }}>Login</Link></li>
              <li><Link to="/register" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none' }}>Register</Link></li>
              <li><Link to="/orders" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none' }}>My Orders</Link></li>
            </ul>
          </div>
          <div>
            <h4 style={{ color: 'white', marginBottom: '12px' }}>Contact</h4>
            <ul style={{ listStyle: 'none', padding: 0, fontSize: '14px', lineHeight: '2' }}>
              <li>📧 support@autohub.com</li>
              <li>📞 +1 (555) 000-0000</li>
            </ul>
          </div>
        </div>
        <hr style={{ margin: '24px 0', borderColor: 'rgba(255,255,255,0.1)' }} />
        <div style={{ textAlign: 'center', fontSize: '14px' }}>
          © {new Date().getFullYear()} AutoHub. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;