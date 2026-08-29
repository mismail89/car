const { Vehicle, Brand } = require('../models');

const getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.findAll({
      where: { user_id: req.user.id },
      include: [{ model: Brand, as: 'brand' }],
      order: [['is_default', 'DESC'], ['created_at', 'DESC']]
    });
    res.json({ success: true, vehicles });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getVehicleById = async (req, res) => {
  try {
    const { id } = req.params;
    const vehicle = await Vehicle.findByPk(id, {
      include: [{ model: Brand, as: 'brand' }]
    });

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (vehicle.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({ success: true, vehicle });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createVehicle = async (req, res) => {
  try {
    const vehicleData = { ...req.body, user_id: req.user.id };
    const vehicle = await Vehicle.create(vehicleData);

    // If this is the first vehicle or set as default, update others
    if (vehicleData.is_default) {
      await Vehicle.update(
        { is_default: false },
        { where: { user_id: req.user.id, id: { [Op.ne]: vehicle.id } } }
      );
    }

    res.status(201).json({ success: true, vehicle });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateVehicle = async (req, res) => {
  try {
    const { id } = req.params;
    const vehicle = await Vehicle.findByPk(id);

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (vehicle.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await vehicle.update(req.body);

    // If set as default, update others
    if (req.body.is_default) {
      await Vehicle.update(
        { is_default: false },
        { where: { user_id: req.user.id, id: { [Op.ne]: vehicle.id } } }
      );
    }

    res.json({ success: true, vehicle });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteVehicle = async (req, res) => {
  try {
    const { id } = req.params;
    const vehicle = await Vehicle.findByPk(id);

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (vehicle.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await vehicle.destroy();
    res.json({ success: true, message: 'Vehicle deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const setDefaultVehicle = async (req, res) => {
  try {
    const { id } = req.params;
    const vehicle = await Vehicle.findByPk(id);

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (vehicle.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Vehicle.update(
      { is_default: false },
      { where: { user_id: req.user.id } }
    );

    vehicle.is_default = true;
    await vehicle.save();

    res.json({ success: true, vehicle });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  setDefaultVehicle
};