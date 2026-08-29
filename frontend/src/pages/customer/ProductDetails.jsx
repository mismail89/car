import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import api from '../../services/api';

const ProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const { addItem } = useCart();

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/products/${id}`);
      setProduct(response.data.product);
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (product) {
      addItem(product, quantity);
      alert('Added to cart!');
    }
  };

  if (loading) return <p>Loading product...</p>;
  if (!product) return <p>Product not found</p>;

  return (
    <div>
      <Link to="/products" style={{ color: '#007bff', marginBottom: '20px', display: 'inline-block' }}>
        ← Back to Products
      </Link>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '40px',
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
      }}>
        {/* Images */}
        <div>
          <div style={{
            height: '400px',
            backgroundColor: '#f5f5f5',
            borderRadius: '8px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '80px'
          }}>
            {product.images?.length > 0 ? (
              <img
                src={product.images[activeImage]?.image_url}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            ) : (
              '🔧'
            )}
          </div>
          {product.images?.length > 1 && (
            <div style={{ display: 'flex', gap: '8px' }}>
              {product.images.map((img, index) => (
                <div
                  key={index}
                  onClick={() => setActiveImage(index)}
                  style={{
                    width: '60px',
                    height: '60px',
                    backgroundColor: '#f5f5f5',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    border: activeImage === index ? '2px solid #007bff' : '2px solid transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '24px'
                  }}
                >
                  <img
                    src={img.image_url}
                    alt={`${product.name} ${index + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <h1 style={{ marginBottom: '8px' }}>{product.name}</h1>
          <p style={{ color: '#666', marginBottom: '16px' }}>
            {product.condition === 'new' ? '🆕 New' : '♻️ Used'}
            {product.part_number && ` • Part #: ${product.part_number}`}
          </p>

          <div style={{ marginBottom: '16px' }}>
            <span style={{ fontSize: '28px', fontWeight: '700', color: '#007bff' }}>
              ${product.price}
            </span>
            {product.stock > 0 && (
              <span style={{ marginLeft: '16px', color: '#28a745' }}>
                In Stock ({product.stock} available)
              </span>
            )}
          </div>

          <p style={{ marginBottom: '16px', lineHeight: '1.6' }}>
            {product.description || 'No description available'}
          </p>

          <div style={{ marginBottom: '16px' }}>
            <strong>Category:</strong> {product.category?.name || 'N/A'}
          </div>

          {product.brand && (
            <div style={{ marginBottom: '16px' }}>
              <strong>Brand:</strong> {product.brand.name}
            </div>
          )}

          {product.warranty && (
            <div style={{ marginBottom: '16px' }}>
              <strong>Warranty:</strong> {product.warranty}
            </div>
          )}

          {product.seller && (
            <div style={{ marginBottom: '24px', padding: '16px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
              <strong>Seller:</strong> {product.seller.shop_name}
              <br />
              <span style={{ color: '#666', fontSize: '14px' }}>
                ⭐ {product.seller.rating || 'N/A'} ({product.seller.total_reviews || 0} reviews)
              </span>
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <input
              type="number"
              min="1"
              max={product.stock || 1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              style={{
                width: '70px',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            />
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              style={{
                padding: '12px 32px',
                backgroundColor: product.stock === 0 ? '#ccc' : '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: product.stock === 0 ? 'not-allowed' : 'pointer'
              }}
            >
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>

      {/* Reviews */}
      {product.reviews?.length > 0 && (
        <div style={{ marginTop: '30px', backgroundColor: 'white', padding: '24px', borderRadius: '12px' }}>
          <h3>Reviews ({product.reviews.length})</h3>
          {product.reviews.map((review, index) => (
            <div key={index} style={{ borderBottom: '1px solid #eee', padding: '12px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{review.user?.name || 'Anonymous'}</strong>
                <span>⭐ {review.rating}/5</span>
              </div>
              <p style={{ color: '#666', marginTop: '4px' }}>{review.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductDetails;