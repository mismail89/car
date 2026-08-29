const { Product, ProductImage, Category, Brand, Seller, Review } = require('../models');
const { Op } = require('sequelize');

// Get all products (Public)
const getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      brand,
      min_price,
      max_price,
      condition,
      seller_id,
      limit = 20,
      offset = 0
    } = req.query;

    const where = {};

    // Build where clause
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { part_number: { [Op.iLike]: `%${search}%` } },
        { oem_number: { [Op.iLike]: `%${search}%` } }
      ];
    }
    if (category) where.category_id = category;
    if (brand) where.brand_id = brand;
    if (condition) where.condition = condition;
    if (seller_id) where.seller_id = seller_id;
    if (min_price) where.price = { [Op.gte]: parseFloat(min_price) };
    if (max_price) where.price = { ...where.price, [Op.lte]: parseFloat(max_price) };

    // Only show approved products for public
    where.is_active = true;
    where.is_approved = true;

    const products = await Product.findAndCountAll({
      where,
      include: [
        { model: Category, as: 'category' },
        { model: Brand, as: 'brand' },
        { model: ProductImage, as: 'images' },
        { model: Seller, as: 'seller', include: ['user'] }
      ],
      limit: parseInt(limit) || 20,
      offset: parseInt(offset) || 0,
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      products: products.rows,
      total: products.count,
      limit: parseInt(limit) || 20,
      offset: parseInt(offset) || 0
    });
  } catch (error) {
    console.error('Error in getProducts:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get single product (Public)
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id, {
      include: [
        { model: Category, as: 'category' },
        { model: Brand, as: 'brand' },
        { model: ProductImage, as: 'images' },
        { model: Seller, as: 'seller', include: ['user'] },
        {
          model: Review,
          as: 'reviews',
          include: ['user'],
          limit: 10,
          order: [['created_at', 'DESC']]
        }
      ]
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Increment views
    product.views = (product.views || 0) + 1;
    await product.save();

    res.json({ success: true, product });
  } catch (error) {
    console.error('Error in getProductById:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Create product (Seller only)
const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      category_id,
      brand_id,
      part_number,
      oem_number,
      condition,
      price,
      stock,
      warranty,
      compatibility
    } = req.body;

    // Check if user has a seller profile
    const seller = await Seller.findOne({ where: { user_id: req.user.id } });
    if (!seller) {
      return res.status(403).json({
        success: false,
        message: 'No seller profile found. Please create a seller profile first.'
      });
    }

    // Create product
    const product = await Product.create({
      seller_id: seller.id,
      name,
      description,
      category_id,
      brand_id,
      part_number,
      oem_number,
      condition: condition || 'new',
      price,
      stock: stock || 0,
      warranty: warranty || '',
      compatibility: compatibility || '',
      is_approved: req.user.role === 'admin' ? true : false,
      is_active: true
    });

    // Handle image uploads
    if (req.files && req.files.length > 0) {
      const images = req.files.map((file, index) => ({
        product_id: product.id,
        image_url: `/uploads/${file.filename}`,
        is_primary: index === 0,
        order: index
      }));
      await ProductImage.bulkCreate(images);
    }

    // Fetch the complete product with images
    const createdProduct = await Product.findByPk(product.id, {
      include: [
        { model: Category, as: 'category' },
        { model: Brand, as: 'brand' },
        { model: ProductImage, as: 'images' },
        { model: Seller, as: 'seller', include: ['user'] }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully. Waiting for admin approval.',
      product: createdProduct
    });
  } catch (error) {
    console.error('Error in createProduct:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update product (Seller only)
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check ownership
    const seller = await Seller.findOne({ where: { user_id: req.user.id } });
    if (req.user.role !== 'admin' && product.seller_id !== seller?.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this product'
      });
    }

    // Prepare update data
    const updates = req.body;
    delete updates.id;
    delete updates.created_at;
    delete updates.updated_at;

    // If not admin, set back to pending approval
    if (req.user.role !== 'admin') {
      updates.is_approved = false;
    }

    await product.update(updates);

    // Handle new images if uploaded
    if (req.files && req.files.length > 0) {
      // Delete old images
      await ProductImage.destroy({ where: { product_id: product.id } });

      const images = req.files.map((file, index) => ({
        product_id: product.id,
        image_url: `/uploads/${file.filename}`,
        is_primary: index === 0,
        order: index
      }));
      await ProductImage.bulkCreate(images);
    }

    const updatedProduct = await Product.findByPk(product.id, {
      include: [
        { model: Category, as: 'category' },
        { model: Brand, as: 'brand' },
        { model: ProductImage, as: 'images' },
        { model: Seller, as: 'seller', include: ['user'] }
      ]
    });

    res.json({
      success: true,
      message: 'Product updated successfully',
      product: updatedProduct
    });
  } catch (error) {
    console.error('Error in updateProduct:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete product (Seller only)
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check ownership
    const seller = await Seller.findOne({ where: { user_id: req.user.id } });
    if (req.user.role !== 'admin' && product.seller_id !== seller?.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this product'
      });
    }

    // Delete product images first
    await ProductImage.destroy({ where: { product_id: product.id } });

    // Delete product
    await product.destroy();

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteProduct:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Admin: Approve product
const approveProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_approved } = req.body;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    product.is_approved = is_approved;
    await product.save();

    res.json({
      success: true,
      message: `Product ${is_approved ? 'approved' : 'rejected'} successfully`,
      product
    });
  } catch (error) {
    console.error('Error in approveProduct:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ✅ MAKE SURE ALL FUNCTIONS ARE EXPORTED
module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  approveProduct
};