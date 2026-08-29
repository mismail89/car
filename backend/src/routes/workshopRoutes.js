const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const {
  getWorkshops,
  getWorkshopById,
  createWorkshop,
  updateWorkshop,
  verifyWorkshop,
  getServices,
  createService,
  getBookings,
  createBooking,
  updateBookingStatus
} = require('../controllers/workshopController');

const router = express.Router();

// Workshop routes
router.get('/', getWorkshops);
router.get('/:id', getWorkshopById);
router.post('/', auth, createWorkshop);
router.put('/:id', auth, updateWorkshop);
router.put('/:id/verify', auth, authorize('admin'), verifyWorkshop);

// Service routes
router.get('/services', getServices);
router.post('/services', auth, createService);

// Booking routes
router.get('/bookings', auth, getBookings);
router.post('/bookings', auth, createBooking);
router.put('/bookings/:id', auth, updateBookingStatus);

module.exports = router;