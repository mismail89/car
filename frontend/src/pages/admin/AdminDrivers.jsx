import React, { useState, useEffect } from 'react';
import adminApi from '../../services/adminApi';

const AdminDrivers = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: 'all', search: '' });
  const [stats, setStats] = useState({ total: 0, verified: 0, unverified: 0, available: 0 });

  useEffect(() => {
    fetchDrivers();
  }, [filters]);

  const fetchDrivers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status === 'verified') params.append('is_verified', 'true');
      if (filters.status === 'unverified') params.append('is_verified', 'false');
      if (filters.status === 'available') params.append('is_available', 'true');
      if (filters.search) params.append('search', filters.search);

      const response = await adminApi.get(`/admin/drivers?${params}`);
      setDrivers(response.data.drivers || []);

      const allDrivers = response.data.drivers || [];
      setStats({
        total: allDrivers.length,
        verified: allDrivers.filter(d => d.is_verified).length,
        unverified: allDrivers.filter(d => !d.is_verified).length,
        available: allDrivers.filter(d => d.is_available).length
      });
    } catch (error) {
      console.error('Error fetching drivers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id, verified) => {
    try {
      await adminApi.put(`/admin/drivers/${id}/verify`, { is_verified: verified });
      fetchDrivers();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update driver');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this driver?')) return;
    try {
      await adminApi.delete(`/admin/drivers/${id}`);
      fetchDrivers();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete driver');
    }
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '60px' }}>
      <p>Loading drivers...</p>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1>🚚 Driver Management</h1>
          <p style={{ color: '#718096', fontSize: '14px' }}>
            Total: {stats.total} • Verified: {stats.verified} • Unverified: {stats.unverified} • Available: {stats.available}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        marginBottom: '20px',
        backgroundColor: 'white',
        padding: '16px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
      }}>
        <input
          type="text"
          placeholder="Search drivers..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          style={{
            padding: '8px 14px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '14px',
            flex: '1',
            minWidth: '150px'
          }}
        />
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          style={{
            padding: '8px 14px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '14px'
          }}
        >
          <option value="all">All Drivers</option>
          <option value="verified">Verified</option>
          <option value="unverified">Unverified</option>
          <option value="available">Available</option>
        </select>
        <button
          onClick={() => setFilters({ status: 'all', search: '' })}
          style={{
            padding: '8px 16px',
            backgroundColor: '#a0aec0',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          Reset
        </button>
      </div>

      {/* Drivers Grid */}
      {drivers.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', backgroundColor: 'white', borderRadius: '12px' }}>
          <p style={{ color: '#718096' }}>No drivers found</p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '20px'
        }}>
          {drivers.map((driver) => (
            <div
              key={driver.id}
              style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '20px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                border: driver.is_verified ? '2px solid #48bb78' : '2px solid #ecc94b'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <h3 style={{ margin: 0 }}>{driver.user?.name || 'Unknown Driver'}</h3>
                <span style={{
                  display: 'inline-block',
                  padding: '2px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '600',
                  backgroundColor: driver.is_available ? '#c6f6d5' : '#fed7d7',
                  color: driver.is_available ? '#276749' : '#9b2c2c'
                }}>
                  {driver.is_available ? '🟢 Available' : '🔴 Unavailable'}
                </span>
              </div>
              <p style={{ color: '#718096', fontSize: '14px', marginTop: '8px' }}>
                <strong>Vehicle:</strong> {driver.vehicle_type || 'N/A'}
              </p>
              <p style={{ fontSize: '14px' }}>
                <strong>Company:</strong> {driver.transport_company || 'N/A'}
              </p>
              <p style={{ fontSize: '14px' }}>
                <strong>Rating:</strong> ⭐ {driver.rating || 'N/A'}
              </p>
              <p style={{ fontSize: '14px' }}>
                <strong>Status:</strong>{' '}
                <span style={{
                  display: 'inline-block',
                  padding: '2px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '600',
                  backgroundColor: driver.is_verified ? '#c6f6d5' : '#fefcbf',
                  color: driver.is_verified ? '#276749' : '#975a16'
                }}>
                  {driver.is_verified ? '✅ Verified' : '⏳ Pending'}
                </span>
              </p>
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                {!driver.is_verified ? (
                  <button
                    onClick={() => handleVerify(driver.id, true)}
                    style={{
                      flex: 1,
                      padding: '8px',
                      backgroundColor: '#48bb78',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    Verify
                  </button>
                ) : (
                  <button
                    onClick={() => handleVerify(driver.id, false)}
                    style={{
                      flex: 1,
                      padding: '8px',
                      backgroundColor: '#ecc94b',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    Unverify
                  </button>
                )}
                <button
                  onClick={() => handleDelete(driver.id)}
                  style={{
                    flex: 1,
                    padding: '8px',
                    backgroundColor: '#fc8181',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminDrivers;