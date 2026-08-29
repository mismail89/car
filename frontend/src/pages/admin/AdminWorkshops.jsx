import React, { useState, useEffect } from 'react';
import adminApi from '../../services/adminApi';

const AdminWorkshops = () => {
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: 'all', search: '' });
  const [stats, setStats] = useState({ total: 0, verified: 0, unverified: 0 });

  useEffect(() => {
    fetchWorkshops();
  }, [filters]);

  const fetchWorkshops = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status === 'verified') params.append('is_verified', 'true');
      if (filters.status === 'unverified') params.append('is_verified', 'false');
      if (filters.search) params.append('search', filters.search);

      const response = await adminApi.get(`/admin/workshops?${params}`);
      setWorkshops(response.data.workshops || []);

      const allWorkshops = response.data.workshops || [];
      setStats({
        total: allWorkshops.length,
        verified: allWorkshops.filter(w => w.is_verified).length,
        unverified: allWorkshops.filter(w => !w.is_verified).length
      });
    } catch (error) {
      console.error('Error fetching workshops:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id, verified) => {
    try {
      await adminApi.put(`/admin/workshops/${id}/verify`, { is_verified: verified });
      fetchWorkshops();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update workshop');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this workshop?')) return;
    try {
      await adminApi.delete(`/admin/workshops/${id}`);
      fetchWorkshops();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete workshop');
    }
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '60px' }}>
      <p>Loading workshops...</p>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1>🔧 Workshop Management</h1>
          <p style={{ color: '#718096', fontSize: '14px' }}>
            Total: {stats.total} • Verified: {stats.verified} • Unverified: {stats.unverified}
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
          placeholder="Search workshops..."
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
          <option value="all">All Workshops</option>
          <option value="verified">Verified</option>
          <option value="unverified">Unverified</option>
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

      {/* Workshops Grid */}
      {workshops.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', backgroundColor: 'white', borderRadius: '12px' }}>
          <p style={{ color: '#718096' }}>No workshops found</p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '20px'
        }}>
          {workshops.map((workshop) => (
            <div
              key={workshop.id}
              style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '20px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                border: workshop.is_verified ? '2px solid #48bb78' : '2px solid #ecc94b'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <h3 style={{ margin: 0 }}>{workshop.name}</h3>
                <span style={{
                  display: 'inline-block',
                  padding: '2px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '600',
                  backgroundColor: workshop.is_verified ? '#c6f6d5' : '#fefcbf',
                  color: workshop.is_verified ? '#276749' : '#975a16'
                }}>
                  {workshop.is_verified ? '✅ Verified' : '⏳ Pending'}
                </span>
              </div>
              <p style={{ color: '#718096', fontSize: '14px', marginTop: '8px' }}>
                {workshop.location || 'Location not specified'}
              </p>
              <p style={{ fontSize: '14px' }}>
                <strong>Owner:</strong> {workshop.user?.name || 'N/A'}
              </p>
              <p style={{ fontSize: '14px' }}>
                <strong>Rating:</strong> ⭐ {workshop.rating || 'N/A'}
              </p>
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                {!workshop.is_verified ? (
                  <button
                    onClick={() => handleVerify(workshop.id, true)}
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
                    onClick={() => handleVerify(workshop.id, false)}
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
                  onClick={() => handleDelete(workshop.id)}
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

export default AdminWorkshops;