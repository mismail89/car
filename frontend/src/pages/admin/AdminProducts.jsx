import React, { useState, useEffect } from 'react';
import adminApi from '../../services/adminApi';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', status: 'all' });
  const [stats, setStats] = useState({ total: 0, approved: 0, pending: 0 });

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.status === 'approved') params.append('is_approved', 'true');
      if (filters.status === 'pending') params.append('is_approved', 'false');

      const response = await adminApi.get(`/admin/products?${params}`);
      setProducts(response.data.products || []);

      const allProducts = response.data.products || [];
      setStats({
        total: allProducts.length,
        approved: allProducts.filter(p => p.is_approved).length,
        pending: allProducts.filter(p => !p.is_approved).length
      });
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (productId, approved) => {
    try {
      await adminApi.put(`/admin/products/${productId}/approve`, { is_approved: approved });
      fetchProducts();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update product');
    }
  };

  const handleDelete = async (productId) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await adminApi.delete(`/admin/products/${productId}`);
      fetchProducts();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete product');
    }
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '60px' }}>
      <p>Loading products...</p>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1>📦 Product Management</h1>
          <p style={{ color: '#718096', fontSize: '14px' }}>
            Total: {stats.total} • Approved: {stats.approved} • Pending: {stats.pending}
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
          placeholder="Search products..."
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
          <option value="all">All Products</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
        </select>
        <button
          onClick={() => setFilters({ search: '', status: 'all' })}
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

      {/* Products Grid */}
      {products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', backgroundColor: 'white', borderRadius: '12px' }}>
          <p style={{ color: '#718096' }}>No products found</p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: '20px'
        }}>
          {products.map((product) => (
            <div
              key={product.id}
              style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '16px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{
                height: '140px',
                backgroundColor: '#f7fafc',
                borderRadius: '8px',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden'
              }}>
                {product.images?.length > 0 ? (
                  <img
                    src={product.images[0].image_url}
                    alt={product.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <span style={{ fontSize: '48px' }}>🔧</span>
                )}
              </div>
              <h4 style={{ fontSize: '16px', marginBottom: '4px' }}>{product.name}</h4>
              <p style={{ color: '#718096', fontSize: '14px' }}>
                {product.seller?.shop_name || 'Unknown Seller'}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                <span style={{ fontSize: '20px', fontWeight: '700', color: '#3a7bd5' }}>
                  ${product.price}
                </span>
                <span style={{
                  display: 'inline-block',
                  padding: '2px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '600',
                  backgroundColor: product.is_approved ? '#c6f6d5' : '#fefcbf',
                  color: product.is_approved ? '#276749' : '#975a16'
                }}>
                  {product.is_approved ? '✅ Approved' : '⏳ Pending'}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                {!product.is_approved ? (
                  <button
                    onClick={() => handleApprove(product.id, true)}
                    style={{
                      flex: 1,
                      padding: '6px',
                      backgroundColor: '#48bb78',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}
                  >
                    Approve
                  </button>
                ) : (
                  <button
                    onClick={() => handleApprove(product.id, false)}
                    style={{
                      flex: 1,
                      padding: '6px',
                      backgroundColor: '#ecc94b',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}
                  >
                    Unapprove
                  </button>
                )}
                <button
                  onClick={() => handleDelete(product.id)}
                  style={{
                    flex: 1,
                    padding: '6px',
                    backgroundColor: '#fc8181',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: '600'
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

export default AdminProducts;