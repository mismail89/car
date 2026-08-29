import React from 'react';

const Card = ({ children, title, className = '', padding = '20px', shadow = true }) => {
  return (
    <div className={className} style={{
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: padding,
      boxShadow: shadow ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
      transition: 'box-shadow 0.2s'
    }}>
      {title && (
        <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>{title}</h3>
      )}
      {children}
    </div>
  );
};

export default Card;