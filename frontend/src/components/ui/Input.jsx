import React from 'react';

const Input = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  required = false,
  placeholder = '',
  error = '',
  className = '',
  ...props
}) => {
  return (
    <div className={className} style={{ marginBottom: '16px' }}>
      {label && (
        <label htmlFor={name} style={{
          display: 'block',
          marginBottom: '4px',
          fontWeight: '500',
          fontSize: '14px'
        }}>
          {label} {required && <span style={{ color: '#dc3545' }}>*</span>}
        </label>
      )}
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        style={{
          width: '100%',
          padding: '10px 12px',
          border: `1px solid ${error ? '#dc3545' : '#ddd'}`,
          borderRadius: '8px',
          fontSize: '14px',
          outline: 'none',
          transition: 'border-color 0.2s',
          ...(props.style || {})
        }}
        onFocus={(e) => {
          if (!error) e.target.style.borderColor = '#007bff';
        }}
        onBlur={(e) => {
          if (!error) e.target.style.borderColor = '#ddd';
        }}
        {...props}
      />
      {error && (
        <p style={{ color: '#dc3545', fontSize: '12px', marginTop: '4px' }}>{error}</p>
      )}
    </div>
  );
};

export default Input;
