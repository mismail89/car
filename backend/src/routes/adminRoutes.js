const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const {
  // Dashboard
  getDashboardStats,
  getRecentActivities,
  getReports,

  // User Management
  getUsers,
  updateUserStatus,
  verifyUser,
  deleteUser,

  // Product Management
  getProducts,
  approveProduct,
  deleteProduct,

  // Order Management
  getOrders,
  updateOrderStatus,
  deleteOrder,

  // Workshop Management
  getWorkshops,
  verifyWorkshop,
  deleteWorkshop,

  // Driver Management
  getDrivers,
  verifyDriver,
  deleteDriver,

  // Transport Management
  getTransportRequests,
  assignDriver,
  updateTransportStatus
} = require('../controllers/adminController');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(auth, authorize('admin'));

// ============================================
// DASHBOARD ROUTES
// ============================================
router.get('/dashboard/stats', getDashboardStats);
router.get('/dashboard/activities', getRecentActivities);

// ============================================
// REPORTS ROUTES
// ============================================
router.get('/reports', getReports);

// ============================================
// USER MANAGEMENT ROUTES
// ============================================
router.get('/users', getUsers);
router.put('/users/:id/status', updateUserStatus);
router.put('/users/:id/verify', verifyUser);
router.delete('/users/:id', deleteUser);

// ============================================
// PRODUCT MANAGEMENT ROUTES
// ============================================
router.get('/products', getProducts);
router.put('/products/:id/approve', approveProduct);
router.delete('/products/:id', deleteProduct);

// ============================================
// ORDER MANAGEMENT ROUTES
// ============================================
router.get('/orders', getOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.delete('/orders/:id', deleteOrder);

// ============================================
// WORKSHOP MANAGEMENT ROUTES
// ============================================
router.get('/workshops', getWorkshops);
router.put('/workshops/:id/verify', verifyWorkshop);
router.delete('/workshops/:id', deleteWorkshop);

// ============================================
// DRIVER MANAGEMENT ROUTES
// ============================================
router.get('/drivers', getDrivers);
router.put('/drivers/:id/verify', verifyDriver);
router.delete('/drivers/:id', deleteDriver);

// ============================================
// TRANSPORT MANAGEMENT ROUTES
// ============================================
router.get('/transport', getTransportRequests);
router.put('/transport/:id/assign', assignDriver);
router.put('/transport/:id/status', updateTransportStatus);

module.exports = router;