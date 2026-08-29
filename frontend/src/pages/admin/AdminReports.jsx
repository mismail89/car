import React, { useState, useEffect } from 'react';
import adminApi from '../../services/adminApi';

const AdminReports = () => {
  const [reports, setReports] = useState({
    daily_sales: [],
    monthly_sales: [],
    top_products: [],
    customer_growth: [],
    total_revenue: 0,
    total_orders: 0,
    active_users: 0,
    platform_commission: 0
  });
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('month');

  useEffect(() => {
    fetchReports();
  }, [period]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await adminApi.get(`/admin/reports?period=${period}`);
      setReports(response.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '60px' }}>
      <p>Loading reports...</p>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>📊 Reports & Analytics</h1>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          style={{
            padding: '8px 14px',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '14px'
          }}
        >
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="year">This Year</option>
        </select>
      </div>

      {/* Summary Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '14px', color: '#718096' }}>Total Revenue</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#38a169' }}>
            ${reports.total_revenue?.toFixed(2) || '0.00'}
          </div>
        </div>
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '14px', color: '#718096' }}>Total Orders</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#4299e1' }}>
            {reports.total_orders || 0}
          </div>
        </div>
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '14px', color: '#718096' }}>Active Users</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#9f7aea' }}>
            {reports.active_users || 0}
          </div>
        </div>
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '14px', color: '#718096' }}>Platform Commission</div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#ed8936' }}>
            ${reports.platform_commission?.toFixed(2) || '0.00'}
          </div>
        </div>
      </div>

      {/* Charts and Tables */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px',
        marginBottom: '24px'
      }}>
        {/* Daily Sales */}
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          <h3 style={{ marginBottom: '16px' }}>📈 Daily Sales</h3>
          {reports.daily_sales.length === 0 ? (
            <p style={{ color: '#718096' }}>No data available</p>
          ) : (
            reports.daily_sales.slice(0, 7).map((day, index) => (
              <div key={index} style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: index < 6 ? '1px solid #e2e8f0' : 'none'
              }}>
                <span>{day.date}</span>
                <span style={{ fontWeight: '600', color: '#38a169' }}>${day.total}</span>
              </div>
            ))
          )}
        </div>

        {/* Top Products */}
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          <h3 style={{ marginBottom: '16px' }}>🏆 Top Products</h3>
          {reports.top_products.length === 0 ? (
            <p style={{ color: '#718096' }}>No data available</p>
          ) : (
            reports.top_products.slice(0, 5).map((product, index) => (
              <div key={index} style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: index < 4 ? '1px solid #e2e8f0' : 'none'
              }}>
                <span>{product.name}</span>
                <span style={{ fontWeight: '600', color: '#4299e1' }}>{product.sales} sold</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Monthly Sales and Customer Growth */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          <h3 style={{ marginBottom: '16px' }}>📊 Monthly Sales</h3>
          {reports.monthly_sales.length === 0 ? (
            <p style={{ color: '#718096' }}>No data available</p>
          ) : (
            reports.monthly_sales.slice(0, 6).map((month, index) => (
              <div key={index} style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: index < 5 ? '1px solid #e2e8f0' : 'none'
              }}>
                <span>{month.month}</span>
                <span style={{ fontWeight: '600', color: '#38a169' }}>${month.total}</span>
              </div>
            ))
          )}
        </div>

        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          <h3 style={{ marginBottom: '16px' }}>👤 Customer Growth</h3>
          {reports.customer_growth.length === 0 ? (
            <p style={{ color: '#718096' }}>No data available</p>
          ) : (
            reports.customer_growth.slice(0, 6).map((month, index) => (
              <div key={index} style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: index < 5 ? '1px solid #e2e8f0' : 'none'
              }}>
                <span>{month.month}</span>
                <span style={{ fontWeight: '600', color: '#9f7aea' }}>{month.count} users</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminReports;