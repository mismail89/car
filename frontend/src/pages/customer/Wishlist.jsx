import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const response = await api.get('/wishlist');
      setWishlist(response.data.wishlist || []);
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id) => {
    try {
      await api.delete(`/wishlist/${id}`);
      fetchWishlist();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to remove from wishlist');
    }
  };

  if (loading) return <p>Loading wishlist...</p>;

  return (
    <div>
      <h1 style={{ marginBottom: '24px' }}>My Wishlist</h1>

      {wishlist.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: 'white', borderRadius: '12px' }}>
          <p style={{ fontSize: '18px', color: '#666' }}>Your wishlist is empty</p>
          <Link to="/products">
            <button style={{
              marginTop: '16px',
              padding: '10px 24px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}>
              Browse Products
            </button>
          </Link>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '20px'
        }}>
          {wishlist.map((item) => (
            <div
              key={item.id}
              style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '16px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
              }}
            >
              <Link to={`/products/${item.product_id}`} style={{ textDecoration: 'none' }}>
                <div style={{
                  height: '150px',
                  backgroundColor: '#f0f0f0',
                  borderRadius: '8px',
                  marginBottom: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '40px'
                }}>
                  {item.product?.images?.length > 0 ? (
                    <img
                      src={item.product.images[0].image_url}
                      alt={item.product.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }}
                    />
                  ) : (
                    '🔧'
                  )}
                </div>
                <h4 style={{ color: '#333' }}>{item.product?.name || 'Product'}</h4>
                <p style={{ fontWeight: '600', color: '#007bff' }}>${item.product?.price || '0.00'}</p>
              </Link>
              <button
                onClick={() => handleRemove(item.id)}
                style={{
                  width: '100%',
                  marginTop: '8px',
                  padding: '6px',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;