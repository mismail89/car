import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get('/products', {
          params: { limit: 8 }
        });
        setFeaturedProducts(response.data.products);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
        color: 'white',
        padding: '60px 40px',
        borderRadius: '16px',
        textAlign: 'center',
        marginBottom: '40px'
      }}>
        <h1 style={{ fontSize: '42px', marginBottom: '16px' }}>
          Your Complete Automotive Solution
        </h1>
        <p style={{ fontSize: '18px', opacity: 0.9, maxWidth: '600px', margin: '0 auto 30px' }}>
          Find spare parts, book workshops, and request vehicle transport all in one place
        </p>
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/products">
            <button style={{
              padding: '14px 32px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600'
            }}>
              Browse Parts
            </button>
          </Link>
          <Link to="/workshop-booking">
            <button style={{
              padding: '14px 32px',
              backgroundColor: 'transparent',
              color: 'white',
              border: '2px solid white',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600'
            }}>
              Book Workshop
            </button>
          </Link>
          <Link to="/transport-request">
            <button style={{
              padding: '14px 32px',
              backgroundColor: 'transparent',
              color: 'white',
              border: '2px solid white',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600'
            }}>
              Request Transport
            </button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section style={{ marginBottom: '40px' }}>
        <h2 style={{ marginBottom: '24px' }}>How It Works</h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px'
        }}>
          {[
            { icon: '🔍', title: 'Search', description: 'Find parts, workshops, or transport' },
            { icon: '🛒', title: 'Choose', description: 'Select what you need' },
            { icon: '✅', title: 'Book', description: 'Confirm your order or booking' },
            { icon: '⭐', title: 'Rate', description: 'Share your experience' }
          ].map((item, index) => (
            <div key={index} style={{
              backgroundColor: 'white',
              padding: '24px',
              borderRadius: '12px',
              textAlign: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>{item.icon}</div>
              <h3>{item.title}</h3>
              <p style={{ color: '#666', fontSize: '14px' }}>{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Featured Parts</h2>
          <Link to="/products" style={{ color: '#007bff' }}>View All →</Link>
        </div>

        {loading ? (
          <p>Loading products...</p>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '20px'
          }}>
            {featuredProducts.map((product) => (
              <Link to={`/products/${product.id}`} key={product.id} style={{ textDecoration: 'none' }}>
                <div style={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  padding: '16px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  cursor: 'pointer'
                }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
                  }}
                >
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
                    🔧
                  </div>
                  <h4 style={{ fontSize: '16px', marginBottom: '4px' }}>{product.name}</h4>
                  <p style={{ color: '#666', fontSize: '14px', marginBottom: '8px' }}>
                    {product.condition === 'new' ? '🆕 New' : '♻️ Used'}
                  </p>
                  <p style={{ fontWeight: '600', fontSize: '18px', color: '#007bff' }}>
                    ${product.price}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;