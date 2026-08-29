import React from 'react';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  className = ''
}) => {
  const variants = {
    primary: { bg: '#007bff', hover: '#0056b3', color: 'white' },
    secondary: { bg: '#6c757d', hover: '#5a6268', color: 'white' },
    success: { bg: '#28a745', hover: '#218838', color: 'white' },
    danger: { bg: '#dc3545', hover: '#c82333', color: 'white' },
    warning: { bg: '#ffc107', hover: '#e0a800', color: '#333' },
    outline: { bg: 'transparent', hover: '#f0f0f0', color: '#007bff', border: '2px solid #007bff' }
  };

  const sizes = {
    sm: { padding: '6px 16px', fontSize: '14px' },
    md: { padding: '10px 24px', fontSize: '16px' },
    lg: { padding: '14px 32px', fontSize: '18px' }
  };

  const style = variants[variant] || variants.primary;
  const sizeStyle = sizes[size] || sizes.md;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={className}
      style={{
        padding: sizeStyle.padding,
        fontSize: sizeStyle.fontSize,
        backgroundColor: style.bg,
        color: style.color,
        border: style.border || 'none',
        borderRadius: '8px',
        cursor: (disabled || loading) ? 'not-allowed' : 'pointer',
        width: fullWidth ? '100%' : 'auto',
        opacity: (disabled || loading) ? 0.6 : 1,
        transition: 'background-color 0.2s, transform 0.1s',
        fontWeight: '600',
        ...(onClick && !disabled && !loading ? { ':hover': { backgroundColor: style.hover } } : {})
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading && onClick) {
          e.target.style.backgroundColor = style.hover;
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && !loading && onClick) {
          e.target.style.backgroundColor = style.bg;
        }
      }}
    >
      {loading ? (
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            display: 'inline-block',
            width: '16px',
            height: '16px',
            border: '2px solid currentColor',
            borderTop: '2px solid transparent',
            borderRadius: '50%',
            animation: 'spin 0.6s linear infinite'
          }} />
          Loading...
        </span>
      ) : children}
    </button>
  );
};

export default Button;