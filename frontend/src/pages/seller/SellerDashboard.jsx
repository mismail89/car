import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const SellerProducts = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category_id: '',
    brand_id: '',
    part_number: '',
    oem_number: '',
    condition: 'new',
    price: '',
    stock: '',
    warranty: '',
    compatibility: ''
  });
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchBrands();
  }, []);

  const fetchProducts = async () => {
    try {
      // Get seller profile first to get seller_id
      const sellerResponse = await api.get('/seller/profile');
      const sellerId = sellerResponse.data.profile?.id;

      if (sellerId) {
        const response = await api.get('/products', {
          params: { seller_id: sellerId }
        });
        setProducts(response.data.products || []);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data.categories || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories([]);
    }
  };

  const fetchBrands = async () => {
    try {
      const response = await api.get('/brands');
      setBrands(response.data.brands || []);
    } catch (error) {
      console.error('Error fetching brands:', error);
      setBrands([]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);

    // Create preview URLs
    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formDataToSend = new FormData();

      // Append all form fields
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          formDataToSend.append(key, value);
        }
      });

      // Append images
      images.forEach((image) => {
        formDataToSend.append('images', image);
      });

      let response;
      if (editingId) {
        response = await api.put(`/products/${editingId}`, formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        response = await api.post('/products', formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      alert(response.data.message || 'Product saved successfully!');
      resetForm();
      fetchProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      alert(error.response?.data?.message || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      name: '',
      description: '',
      category_id: '',
      brand_id: '',
      part_number: '',
      oem_number: '',
      condition: 'new',
      price: '',
      stock: '',
      warranty: '',
      compatibility: ''
    });
    setImages([]);
    setImagePreviews([]);
    setExistingImages([]);
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      category_id: product.category_id || '',
      brand_id: product.brand_id || '',
      part_number: product.part_number || '',
      oem_number: product.oem_number || '',
      condition: product.condition || 'new',
      price: product.price || '',
      stock: product.stock || '',
      warranty: product.warranty || '',
      compatibility: product.compatibility || ''
    });
    setExistingImages(product.images || []);
    setShowForm(true);
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      alert('Product deleted successfully!');
      fetchProducts();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete product');
    }
  };

  const getConditionLabel = (condition) => {
    const labels = {
      new: '🆕 New',
      used: '♻️ Used',
      refurbished: '🔧 Refurbished'
    };
    return labels[condition] || condition;
  };

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '60px' }}>
      <p>Loading products...</p>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>My Products</h1>
        <button
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setShowForm(true);
            }
          }}
          style={{
            padding: '10px 20px',
            backgroundColor: showForm ? '#dc3545' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          {showForm ? 'Cancel' : '+ Add Product'}
        </button>
      </div>

      {/* Product Form */}
      {showForm && (
        <form onSubmit={handleSubmit} style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          marginBottom: '24px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }}>
          <h3 style={{ marginBottom: '8px' }}>
            {editingId ? 'Edit Product' : 'Add New Product'}
          </h3>
          <p style={{ color: '#666', fontSize: '14px', marginBottom: '16px' }}>
            Fill in the details below to {editingId ? 'update' : 'add'} your product
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {/* Product Name */}
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Product Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="e.g. Brake Pads Set"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* Category */}
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Category *
              </label>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px',
                  backgroundColor: 'white'
                }}
              >
                <option value="">-- Select Category --</option>
                {categories.length === 0 ? (
                  <option value="" disabled>No categories available</option>
                ) : (
                  categories.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.icon || '📁'} {c.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Brand */}
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Brand
              </label>
              <select
                name="brand_id"
                value={formData.brand_id}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px',
                  backgroundColor: 'white'
                }}
              >
                <option value="">-- Select Brand --</option>
                {brands.length === 0 ? (
                  <option value="" disabled>No brands available</option>
                ) : (
                  brands.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.logo ? '🏷️' : '🏷️'} {b.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Condition */}
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Condition *
              </label>
              <select
                name="condition"
                value={formData.condition}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px',
                  backgroundColor: 'white'
                }}
              >
                <option value="new">🆕 New</option>
                <option value="used">♻️ Used</option>
                <option value="refurbished">🔧 Refurbished</option>
              </select>
            </div>

            {/* Price */}
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Price ($) *
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
                placeholder="0.00"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* Stock */}
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Stock Quantity *
              </label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                required
                min="0"
                placeholder="0"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* Part Number */}
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Part Number
              </label>
              <input
                type="text"
                name="part_number"
                value={formData.part_number}
                onChange={handleChange}
                placeholder="e.g. BP-1234"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* OEM Number */}
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                OEM Number
              </label>
              <input
                type="text"
                name="oem_number"
                value={formData.oem_number}
                onChange={handleChange}
                placeholder="e.g. 12345-67890"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* Warranty */}
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Warranty
              </label>
              <input
                type="text"
                name="warranty"
                value={formData.warranty}
                onChange={handleChange}
                placeholder="e.g. 1 Year / 12 Months"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* Compatibility */}
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Compatibility
              </label>
              <input
                type="text"
                name="compatibility"
                value={formData.compatibility}
                onChange={handleChange}
                placeholder="e.g. Toyota Camry 2020-2023"
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* Description - Full Width */}
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                placeholder="Describe your product in detail..."
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px',
                  resize: 'vertical',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            {/* Images - Full Width */}
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
                Product Images
              </label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileChange}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '14px'
                }}
              />
              <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                Upload up to 5 images (JPG, PNG, WebP). Max 5MB each.
              </p>

              {/* Existing Images (for edit) */}
              {existingImages.length > 0 && editingId && (
                <div style={{ marginTop: '8px' }}>
                  <p style={{ fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>
                    Current Images:
                  </p>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {existingImages.map((img, index) => (
                      <div key={index} style={{ position: 'relative' }}>
                        <img
                          src={img.image_url}
                          alt={`Current ${index + 1}`}
                          style={{
                            width: '80px',
                            height: '80px',
                            objectFit: 'cover',
                            borderRadius: '4px',
                            border: img.is_primary ? '2px solid #007bff' : '1px solid #ddd'
                          }}
                        />
                        {img.is_primary && (
                          <span style={{
                            position: 'absolute',
                            top: '2px',
                            right: '2px',
                            backgroundColor: '#007bff',
                            color: 'white',
                            fontSize: '10px',
                            padding: '1px 6px',
                            borderRadius: '4px'
                          }}>
                            Primary
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                  <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                    Upload new images to replace all existing images
                  </p>
                </div>
              )}

              {/* New Image Previews */}
              {imagePreviews.length > 0 && (
                <div style={{ marginTop: '8px' }}>
                  <p style={{ fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>
                    New Images:
                  </p>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {imagePreviews.map((preview, index) => (
                      <div key={index} style={{ position: 'relative' }}>
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          style={{
                            width: '80px',
                            height: '80px',
                            objectFit: 'cover',
                            borderRadius: '4px',
                            border: index === 0 ? '2px solid #28a745' : '1px solid #ddd'
                          }}
                        />
                        {index === 0 && (
                          <span style={{
                            position: 'absolute',
                            top: '2px',
                            right: '2px',
                            backgroundColor: '#28a745',
                            color: 'white',
                            fontSize: '10px',
                            padding: '1px 6px',
                            borderRadius: '4px'
                          }}>
                            Primary
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '12px 32px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: submitting ? 'not-allowed' : 'pointer',
                opacity: submitting ? 0.7 : 1,
                fontSize: '16px',
                fontWeight: '600'
              }}
            >
              {submitting ? 'Saving...' : (editingId ? 'Update Product' : 'Add Product')}
            </button>
            <button
              type="button"
              onClick={resetForm}
              style={{
                padding: '12px 24px',
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Product List */}
      {products.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          backgroundColor: 'white',
          borderRadius: '12px'
        }}>
          <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px' }}>📦</span>
          <h3 style={{ marginBottom: '8px' }}>No Products Yet</h3>
          <p style={{ color: '#666', marginBottom: '16px' }}>
            Start selling by adding your first product
          </p>
          <button
            onClick={() => setShowForm(true)}
            style={{
              padding: '10px 24px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            + Add Your First Product
          </button>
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
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                transition: 'transform 0.2s, box-shadow 0.2s',
                cursor: 'default'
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
              {/* Product Image */}
              <div style={{
                height: '140px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                position: 'relative'
              }}>
                {product.images?.length > 0 ? (
                  <img
                    src={product.images[0].image_url}
                    alt={product.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                ) : (
                  <span style={{ fontSize: '48px', opacity: 0.5 }}>🔧</span>
                )}

                {/* Approval Status Badge */}
                <span style={{
                  position: 'absolute',
                  top: '8px',
                  right: '8px',
                  padding: '2px 10px',
                  borderRadius: '12px',
                  fontSize: '11px',
                  fontWeight: '600',
                  backgroundColor: product.is_approved ? '#28a745' : '#ffc107',
                  color: 'white'
                }}>
                  {product.is_approved ? '✅ Approved' : '⏳ Pending'}
                </span>
              </div>

              {/* Product Info */}
              <h4 style={{
                fontSize: '15px',
                marginBottom: '4px',
                fontWeight: '600',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
                {product.name}
              </h4>

              <p style={{
                fontSize: '12px',
                color: '#666',
                marginBottom: '8px'
              }}>
                {getConditionLabel(product.condition)}
                {product.part_number && ` • #${product.part_number}`}
              </p>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '4px'
              }}>
                <span style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#007bff'
                }}>
                  ${parseFloat(product.price).toFixed(2)}
                </span>
                <span style={{
                  fontSize: '13px',
                  color: product.stock > 0 ? '#28a745' : '#dc3545'
                }}>
                  {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
                </span>
              </div>

              {/* Actions */}
              <div style={{
                display: 'flex',
                gap: '8px',
                marginTop: '12px',
                borderTop: '1px solid #eee',
                paddingTop: '12px'
              }}>
                <button
                  onClick={() => handleEdit(product)}
                  style={{
                    flex: 1,
                    padding: '6px 12px',
                    backgroundColor: '#ffc107',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: '500'
                  }}
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(product.id)}
                  style={{
                    flex: 1,
                    padding: '6px 12px',
                    backgroundColor: '#dc3545',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: '500'
                  }}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product Count */}
      {products.length > 0 && (
        <div style={{
          marginTop: '16px',
          padding: '12px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          textAlign: 'center',
          color: '#666',
          fontSize: '14px'
        }}>
          Total Products: <strong>{products.length}</strong>
          {' • '}
          Approved: <strong style={{ color: '#28a745' }}>
            {products.filter(p => p.is_approved).length}
          </strong>
          {' • '}
          Pending: <strong style={{ color: '#ffc107' }}>
            {products.filter(p => !p.is_approved).length}
          </strong>
        </div>
      )}
    </div>
  );
};

export default SellerProducts;