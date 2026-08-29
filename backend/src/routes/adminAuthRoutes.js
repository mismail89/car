const express = require('express');
const adminAuth = require('../middleware/adminAuth');
const {
  adminLogin,
  getAdminProfile,
  updateAdminProfile,
  adminLogout
} = require('../controllers/adminAuthController');

const router = express.Router();

// Public routes
router.post('/login', adminLogin);

// Protected routes
router.get('/profile', adminAuth, getAdminProfile);
router.put('/profile', adminAuth, updateAdminProfile);
router.post('/logout', adminAuth, adminLogout);

module.exports = router;