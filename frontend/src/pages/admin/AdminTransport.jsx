import React, { useState, useEffect } from 'react';
import adminApi from '../../services/adminApi';

const AdminTransport = () => {
  const [transports, setTransports] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: 'all', search: '' });
  const [stats, setStats] = useState({ total: 0, pending: 0, in_transit: 0, delivered: 0 });

  useEffect(() => {
    fetchData();
  }, [filters]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status !== 'all') params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);

      const [transportsRes, driversRes] = await Promise.all([
        adminApi.get(`/admin/transport?${params}`),
        adminApi.get('/admin/drivers?is_available=true')
      ]);

      setTransports(transportsRes.data.requests || []);
      setDrivers(driversRes.data.drivers || []);

      const allTransports = transportsRes.data.requests || [];
      setStats({
        total: allTransports.length,
        pending: allTransports.filter(t => t.status === 'pending').length,
        in_transit: allTransports.filter(t => t.status === 'in_transit').length,
        delivered: allTransports.filter(t => t.status === 'delivered').length
      });
    } catch (error) {
      console.error('Error fetching transport data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignDriver = async (transportId, driverId) => {
    try {
      await adminApi.put(`/admin/transport/${transportId}/assign`, { driver_id: driverId });
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to assign driver');
    }
  };

  const handleStatusUpdate = async (transportId, status) => {
    try {
      await adminApi.put(`/admin/transport/${transportId}/status`, { status });
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update transport status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ecc94b',
      assigned: '#4299e1',
      accepted: '#9f7aea',
      picked_up: '#48bb78',
      in_transit: '#ed8936',
      delivered: '#38a169',
      cancelled: '#fc8181'
    };
    return colors[status] || '#a0aec0';
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '60px' }}>
      <p>Loading transport requests...</p>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1>🚗 Transport Management</h1>
          <p style={{ color: '#718096', fontSize: '14px' }}>
            Total: {stats.total} • Pending: {stats.pending} • In Transit: {stats.in_transit} • Delivered: {stats.delivered}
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
          placeholder="Search by location..."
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
          <option value="all">All Requests</option>
          <option value="pending">Pending</option>
          <option value="assigned">Assigned</option>
          <option value="accepted">Accepted</option>
          <option value="picked_up">Picked Up</option>
          <option value="in_transit">In Transit</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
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

      {/* Transport Table */}
      {transports.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', backgroundColor: 'white', borderRadius: '12px' }}>
          <p style={{ color: '#718096' }}>No transport requests found</p>
        </div>
      ) : (
        <div style={{ overflow: 'auto', backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f7fafc' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', fontSize: '14px' }}>Customer</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', fontSize: '14px' }}>Pickup → Destination</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', fontSize: '14px' }}>Date</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: '600', fontSize: '14px' }}>Driver</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: '600', fontSize: '14px' }}>Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: '600', fontSize: '14px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {transports.map((transport) => (
                <tr key={transport.id} style={{ borderTop: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '12px 16px' }}>{transport.user?.name || 'N/A'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontSize: '14px' }}>
                      <div>{transport.pickup_location}</div>
                      <div style={{ color: '#a0aec0', fontSize: '12px' }}>↓</div>
                      <div>{transport.destination_location}</div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: '14px' }}>
                    {new Date(transport.date).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {transport.driver?.user?.name || (
                      <select
                        onChange={(e) => handleAssignDriver(transport.id, e.target.value)}
                        style={{
                          padding: '4px 8px',
                          border: '1px solid #e2e8f0',
                          borderRadius: '4px',
                          fontSize: '12px',
                          maxWidth: '120px'
                        }}
                        defaultValue=""
                      >
                        <option value="">Assign</option>
                        {drivers.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.user?.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 12px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      backgroundColor: getStatusColor(transport.status) + '20',
                      color: getStatusColor(transport.status)
                    }}>
                      {transport.status || 'pending'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                    <select
                      value={transport.status}
                      onChange={(e) => handleStatusUpdate(transport.id, e.target.value)}
                      style={{
                        padding: '4px 8px',
                        border: '1px solid #e2e8f0',
                        borderRadius: '4px',
                        fontSize: '12px'
                      }}
                    >
                      <option value="pending">Pending</option>
                      <option value="assigned">Assign</option>
                      <option value="accepted">Accept</option>
                      <option value="picked_up">Picked Up</option>
                      <option value="in_transit">In Transit</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancel</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminTransport;