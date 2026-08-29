import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const ResetPassword = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real app, you would send a reset email
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div>
        <h2 style={{ textAlign: 'center', marginBottom: '16px' }}>Check Your Email</h2>
        <p style={{ textAlign: 'center', color: '#666', marginBottom: '20px' }}>
          We've sent a password reset link to <strong>{email}</strong>
        </p>
        <Link to="/login" style={{ display: 'block', textAlign: 'center', color: '#007bff' }}>
          Back to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ textAlign: 'center', marginBottom: '8px' }}>Reset Password</h2>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>
        Enter your email to receive a reset link
      </p>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500' }}>
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '16px'
            }}
            placeholder="your@email.com"
          />
        </div>

        <button
          type="submit"
          style={{
            width: '100%',
            padding: '14px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          Send Reset Link
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <Link to="/login" style={{ color: '#007bff' }}>Back to Sign In</Link>
      </div>
    </div>
  );
};

export default ResetPassword;