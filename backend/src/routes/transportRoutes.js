const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const upload = require('../config/multer');
const {
  getTransportRequests,
  getTransportRequestById,
  createTransportRequest,
  assignDriver,
  updateTransportStatus,
  uploadTransportImage
} = require('../controllers/transportController');

const router = express.Router();

router.get('/', auth, getTransportRequests);
router.get('/:id', auth, getTransportRequestById);
router.post('/', auth, createTransportRequest);
router.put('/:id/assign', auth, authorize('admin'), assignDriver);
router.put('/:id/status', auth, updateTransportStatus);
router.post('/:id/image', auth, upload.single('image'), uploadTransportImage);

module.exports = router;