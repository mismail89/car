// backend/src/routes/productRoutes.js
const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const upload = require('../config/multer');
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/:id', getProductById);

// Protected routes (Seller only)
router.post('/', auth, authorize('seller', 'admin'), upload.array('images', 5), createProduct);
router.put('/:id', auth, authorize('seller', 'admin'), updateProduct);
router.delete('/:id', auth, authorize('seller', 'admin'), deleteProduct);

module.exports = router;