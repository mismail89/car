const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const {
  getDrivers,
  getDriverById,
  createDriver,
  updateDriver,
  verifyDriver,
  getDriverTransports
} = require('../controllers/driverController');

const router = express.Router();

router.get('/', getDrivers);
router.get('/:id', getDriverById);
router.post('/', auth, createDriver);
router.put('/:id', auth, updateDriver);
router.put('/:id/verify', auth, authorize('admin'), verifyDriver);
router.get('/:id/transports', auth, getDriverTransports);

module.exports = router;