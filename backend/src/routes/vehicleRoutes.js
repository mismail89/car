const express = require('express');
const { auth } = require('../middleware/auth');
const {
  getVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  setDefaultVehicle
} = require('../controllers/vehicleController');

const router = express.Router();

router.get('/', auth, getVehicles);
router.get('/:id', auth, getVehicleById);
router.post('/', auth, createVehicle);
router.put('/:id', auth, updateVehicle);
router.delete('/:id', auth, deleteVehicle);
router.put('/:id/default', auth, setDefaultVehicle);

module.exports = router;