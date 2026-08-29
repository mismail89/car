const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const {
  createSellerProfile,
  getSellerProfile,
  updateSellerProfile,
  getSellerStats
} = require('../controllers/sellerController');

const router = express.Router();

// Protected routes - seller only
router.get('/profile', auth, getSellerProfile);
router.post('/profile', auth, createSellerProfile);
router.put('/profile', auth, updateSellerProfile);
router.get('/stats', auth, getSellerStats);

module.exports = router;