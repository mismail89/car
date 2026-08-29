const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const {
  getBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand
} = require('../controllers/brandController');

const router = express.Router();

router.get('/', getBrands);
router.get('/:id', getBrandById);
router.post('/', auth, authorize('admin'), createBrand);
router.put('/:id', auth, authorize('admin'), updateBrand);
router.delete('/:id', auth, authorize('admin'), deleteBrand);

module.exports = router;