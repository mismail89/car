import React from 'react';

const Select = ({
  label,
  name,
  value,
  onChange,
  options = [],
  required = false,
  placeholder = 'Select an option',
  error = '',
  className = ''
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
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        style={{
          width: '100%',
          padding: '10px 12px',
          border: `1px solid ${error ? '#dc3545' : '#ddd'}`,
          borderRadius: '8px',
          fontSize: '14px',
          outline: 'none',
          backgroundColor: 'white',
          transition: 'border-color 0.2s'
        }}
        onFocus={(e) => {
          if (!error) e.target.style.borderColor = '#007bff';
        }}
        onBlur={(e) => {
          if (!error) e.target.style.borderColor = '#ddd';
        }}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <p style={{ color: '#dc3545', fontSize: '12px', marginTop: '4px' }}>{error}</p>
      )}
    </div>
  );
};

export default Select;