import React from 'react';

const Rating = ({ value, max = 5, size = '18px', showValue = true }) => {
  const stars = [];
  for (let i = 1; i <= max; i++) {
    stars.push(
      <span
        key={i}
        style={{
          color: i <= value ? '#ffc107' : '#e4e5e9',
          fontSize: size,
          transition: 'color 0.2s'
        }}
      >
        ★
      </span>
    );
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div style={{ display: 'flex', gap: '2px' }}>{stars}</div>
      {showValue && (
        <span style={{ fontSize: '14px', color: '#666' }}>
          {value?.toFixed(1) || '0.0'}
        </span>
      )}
    </div>
  );
};

export default Rating;