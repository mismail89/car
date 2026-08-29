import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import adminApi from '../../services/adminApi';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '', status: '', search: '' });
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [stats, setStats] = useState({ total: 0, active: 0, suspended: 0 });

  useEffect(() => {
    fetchUsers();
  }, [filters]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.role) params.append('role', filters.role);
      if (filters.status) params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);

      const response = await adminApi.get(`/admin/users?${params}`);
      setUsers(response.data.users || []);

      // Calculate stats
      const allUsers = response.data.users || [];
      setStats({
        total: allUsers.length,
        active: allUsers.filter(u => u.status === 'active').length,
        suspended: allUsers.filter(u => u.status === 'suspended').length
      });
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (userId, status) => {
    if (!confirm(`Are you sure you want to ${status} this user?`)) return;
    try {
      await adminApi.put(`/admin/users/${userId}/status`, { status });
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update user status');
    }
  };

  const handleVerify = async (userId, verified) => {
    try {
      await adminApi.put(`/admin/users/${userId}/verify`, { is_verified: verified });
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update user verification');
    }
  };

  const handleDelete = async (userId) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    try {
      await adminApi.delete(`/admin/users/${userId}`);
      fetchUsers();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      active: '#48bb78',
      suspended: '#fc8181',
      inactive: '#a0aec0'
    };
    return colors[status] || '#a0aec0';
  };

  const getRoleBadge = (role) => {
    const colors = {
      admin: '#fc8181',
      seller: '#48bb78',
      workshop: '#4299e1',
      driver: '#9f7aea',
      customer: '#a0aec0'
    };
    return {
      color: colors[role] || '#a0aec0',
      label: role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Unknown'
    };
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '60px' }}>
      <p>Loading users...</p>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1>👤 User Management</h1>
          <p style={{ color: '#718096', fontSize: '14px' }}>
            Total: {stats.total} • Active: {stats.active} • Suspended: {stats.suspended}
          </p>
        </div>
        <button
          onClick={() => {
            setFilters({ role: '', status: '', search: '' });
          }}
          style={{
            padding: '8px 16px',
            backgroundColor: '#a0aec0',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          Reset Filters
        </button>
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
          placeholder="Search by name or email..."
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
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
          style={{
            padding: '8px 14px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '14px'
          }}
        >
          <option value="">All Roles</option>
          <option value="customer">Customer</option>
          <option value="seller">Seller</option>
          <option value="workshop">Workshop</option>
          <option value="driver">Driver</option>
          <option value="admin">Admin</option>
        </select>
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
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Users Table */}
      {users.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', backgroundColor: 'white', borderRadius: '12px' }}>
          <p style={{ color: '#718096' }}>No users found</p>
        </div>
      ) : (
        <div style={{ overflow: 'auto', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f7fafc' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', fontSize: '14px' }}>User</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', fontSize: '14px' }}>Email</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: '600', fontSize: '14px' }}>Role</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: '600', fontSize: '14px' }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: '600', fontSize: '14px' }}>Verified</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: '600', fontSize: '14px' }}>Joined</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: '600', fontSize: '14px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const roleBadge = getRoleBadge(user.role);
                return (
                  <tr key={user.id} style={{ borderTop: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          backgroundColor: '#e2e8f0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '16px',
                          fontWeight: '600',
                          color: '#4a5568'
                        }}>
                          {user.name?.charAt(0) || 'U'}
                        </div>
                        <strong>{user.name}</strong>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#4a5568' }}>{user.email}</td>
                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '2px 12px',
                        borderRadius: '12px',
                        backgroundColor: roleBadge.color + '20',
                        color: roleBadge.color,
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        {roleBadge.label}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '2px 12px',
                        borderRadius: '12px',
                        backgroundColor: getStatusColor(user.status) + '20',
                        color: getStatusColor(user.status),
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        {user.status || 'active'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                      {user.is_verified ? '✅' : '❌'}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'center', fontSize: '14px' }}>
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        {user.role !== 'admin' && (
                          <>
                            {user.status === 'active' ? (
                              <button
                                onClick={() => handleStatusChange(user.id, 'suspended')}
                                style={{
                                  padding: '4px 12px',
                                  backgroundColor: '#ecc94b',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  fontSize: '12px'
                                }}
                              >
                                Suspend
                              </button>
                            ) : (
                              <button
                                onClick={() => handleStatusChange(user.id, 'active')}
                                style={{
                                  padding: '4px 12px',
                                  backgroundColor: '#48bb78',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  fontSize: '12px'
                                }}
                              >
                                Activate
                              </button>
                            )}
                            {!user.is_verified ? (
                              <button
                                onClick={() => handleVerify(user.id, true)}
                                style={{
                                  padding: '4px 12px',
                                  backgroundColor: '#4299e1',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  fontSize: '12px'
                                }}
                              >
                                Verify
                              </button>
                            ) : (
                              <button
                                onClick={() => handleVerify(user.id, false)}
                                style={{
                                  padding: '4px 12px',
                                  backgroundColor: '#a0aec0',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  fontSize: '12px'
                                }}
                              >
                                Unverify
                              </button>
                            )}
                            <button
                              onClick={() => handleDelete(user.id)}
                              style={{
                                padding: '4px 12px',
                                backgroundColor: '#fc8181',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '12px'
                              }}
                            >
                              Delete
                            </button>
                          </>
                        )}
                        {user.role === 'admin' && (
                          <span style={{ fontSize: '12px', color: '#a0aec0' }}>Protected</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;