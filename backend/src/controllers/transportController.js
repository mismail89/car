const { TransportRequest, Driver, User, Vehicle, Notification } = require('../models');

const getTransportRequests = async (req, res) => {
  try {
    let where = {};
    if (req.user.role === 'customer') {
      where.user_id = req.user.id;
    } else if (req.user.role === 'driver') {
      const driver = await Driver.findOne({ where: { user_id: req.user.id } });
      where.driver_id = driver?.id;
    }

    const requests = await TransportRequest.findAll({
      where,
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: Vehicle, as: 'vehicle' },
        { model: Driver, as: 'driver', include: ['user'] }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTransportRequestById = async (req, res) => {
  try {
    const { id } = req.params;
    const request = await TransportRequest.findByPk(id, {
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: Vehicle, as: 'vehicle' },
        { model: Driver, as: 'driver', include: ['user'] }
      ]
    });

    if (!request) {
      return res.status(404).json({ message: 'Transport request not found' });
    }

    // Check authorization
    const driver = await Driver.findOne({ where: { user_id: req.user.id } });
    if (req.user.role === 'customer' && request.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (req.user.role === 'driver' && request.driver_id !== driver?.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({ success: true, request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createTransportRequest = async (req, res) => {
  try {
    const {
      vehicle_id,
      pickup_location,
      pickup_address,
      destination_location,
      destination_address,
      vehicle_condition,
      date,
      time,
      notes
    } = req.body;

    const request = await TransportRequest.create({
      user_id: req.user.id,
      vehicle_id,
      pickup_location,
      pickup_address,
      destination_location,
      destination_address,
      vehicle_condition,
      date,
      time,
      notes,
      status: 'pending'
    });

    res.status(201).json({ success: true, request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const assignDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const { driver_id } = req.body;

    const request = await TransportRequest.findByPk(id);
    if (!request) {
      return res.status(404).json({ message: 'Transport request not found' });
    }

    const driver = await Driver.findByPk(driver_id);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    request.driver_id = driver_id;
    request.status = 'assigned';
    await request.save();

    // Send notification to driver
    await Notification.create({
      user_id: driver.user_id,
      title: 'New Transport Assignment',
      message: 'You have been assigned a new transport request.',
      type: 'transport'
    });

    // Send notification to customer
    await Notification.create({
      user_id: request.user_id,
      title: 'Transport Assigned',
      message: 'A driver has been assigned to your transport request.',
      type: 'transport'
    });

    res.json({ success: true, request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateTransportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const request = await TransportRequest.findByPk(id);
    if (!request) {
      return res.status(404).json({ message: 'Transport request not found' });
    }

    const driver = await Driver.findOne({ where: { user_id: req.user.id } });
    if (req.user.role === 'driver' && request.driver_id !== driver?.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    request.status = status;
    if (status === 'picked_up') {
      request.picked_up_at = new Date();
    }
    if (status === 'delivered') {
      request.delivered_at = new Date();
    }
    await request.save();

    // Send notification
    await Notification.create({
      user_id: request.user_id,
      title: 'Transport Status Updated',
      message: `Your transport request status is now: ${status}`,
      type: 'transport'
    });

    res.json({ success: true, request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const uploadTransportImage = async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.body; // 'pickup' or 'delivery'

    const request = await TransportRequest.findByPk(id);
    if (!request) {
      return res.status(404).json({ message: 'Transport request not found' });
    }

    const driver = await Driver.findOne({ where: { user_id: req.user.id } });
    if (req.user.role !== 'admin' && request.driver_id !== driver?.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (req.file) {
      const imageUrl = `/uploads/${req.file.filename}`;
      if (type === 'pickup') {
        request.pickup_image = imageUrl;
      } else if (type === 'delivery') {
        request.delivery_image = imageUrl;
      }
      await request.save();
    }

    res.json({ success: true, request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getTransportRequests,
  getTransportRequestById,
  createTransportRequest,
  assignDriver,
  updateTransportStatus,
  uploadTransportImage
};