const { Driver, TransportRequest, User, Vehicle, Review } = require('../models');

const getDrivers = async (req, res) => {
  try {
    const { is_verified, is_available } = req.query;
    const where = {};
    if (is_verified !== undefined) where.is_verified = is_verified === 'true';
    if (is_available !== undefined) where.is_available = is_available === 'true';

    const drivers = await Driver.findAll({
      where,
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: Review, as: 'reviews' }
      ],
      order: [['rating', 'DESC']]
    });

    res.json({ success: true, drivers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDriverById = async (req, res) => {
  try {
    const { id } = req.params;
    const driver = await Driver.findByPk(id, {
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        {
          model: Review,
          as: 'reviews',
          include: ['user'],
          limit: 10,
          order: [['created_at', 'DESC']]
        },
        {
          model: TransportRequest,
          as: 'transports',
          limit: 10,
          order: [['created_at', 'DESC']]
        }
      ]
    });

    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    res.json({ success: true, driver });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createDriver = async (req, res) => {
  try {
    const {
      vehicle_type,
      license_number,
      license_expiry,
      transport_company
    } = req.body;

    // Check if user already has a driver profile
    const existing = await Driver.findOne({ where: { user_id: req.user.id } });
    if (existing) {
      return res.status(400).json({ message: 'You already have a driver profile' });
    }

    const driver = await Driver.create({
      user_id: req.user.id,
      vehicle_type,
      license_number,
      license_expiry,
      transport_company,
      is_verified: req.user.role === 'admin' ? true : false
    });

    // Update user role if needed
    if (req.user.role !== 'driver') {
      const user = await User.findByPk(req.user.id);
      user.role = 'driver';
      await user.save();
    }

    res.status(201).json({ success: true, driver });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const driver = await Driver.findByPk(id);

    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    if (driver.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await driver.update(req.body);
    res.json({ success: true, driver });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const verifyDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_verified } = req.body;

    const driver = await Driver.findByPk(id);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    driver.is_verified = is_verified;
    await driver.save();

    res.json({ success: true, driver });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDriverTransports = async (req, res) => {
  try {
    const { id } = req.params;
    const driver = await Driver.findByPk(id);

    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    const transports = await TransportRequest.findAll({
      where: { driver_id: id },
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: Vehicle, as: 'vehicle' }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ success: true, transports });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDrivers,
  getDriverById,
  createDriver,
  updateDriver,
  verifyDriver,
  getDriverTransports
};