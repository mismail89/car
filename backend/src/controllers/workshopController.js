const { Workshop, Service, Booking, User, Vehicle, Review } = require('../models');

const getWorkshops = async (req, res) => {
  try {
    const { search, is_verified } = req.query;
    const where = {};
    if (is_verified !== undefined) where.is_verified = is_verified === 'true';

    const workshops = await Workshop.findAll({
      where,
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: Service, as: 'services' },
        { model: Review, as: 'reviews' }
      ],
      order: [['rating', 'DESC']]
    });

    res.json({ success: true, workshops });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getWorkshopById = async (req, res) => {
  try {
    const { id } = req.params;
    const workshop = await Workshop.findByPk(id, {
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: Service, as: 'services' },
        {
          model: Review,
          as: 'reviews',
          include: ['user'],
          limit: 10,
          order: [['created_at', 'DESC']]
        }
      ]
    });

    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }

    res.json({ success: true, workshop });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createWorkshop = async (req, res) => {
  try {
    const {
      name,
      description,
      location,
      address,
      phone,
      working_hours
    } = req.body;

    // Check if user already has a workshop
    const existing = await Workshop.findOne({ where: { user_id: req.user.id } });
    if (existing) {
      return res.status(400).json({ message: 'You already have a workshop profile' });
    }

    const workshop = await Workshop.create({
      user_id: req.user.id,
      name,
      description,
      location,
      address,
      phone,
      working_hours,
      is_verified: req.user.role === 'admin' ? true : false
    });

    // Update user role if needed
    if (req.user.role !== 'workshop') {
      const user = await User.findByPk(req.user.id);
      user.role = 'workshop';
      await user.save();
    }

    res.status(201).json({ success: true, workshop });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateWorkshop = async (req, res) => {
  try {
    const { id } = req.params;
    const workshop = await Workshop.findByPk(id);

    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }

    if (workshop.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await workshop.update(req.body);
    res.json({ success: true, workshop });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const verifyWorkshop = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_verified } = req.body;

    const workshop = await Workshop.findByPk(id);
    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }

    workshop.is_verified = is_verified;
    await workshop.save();

    res.json({ success: true, workshop });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Services
const getServices = async (req, res) => {
  try {
    const { workshop_id } = req.query;
    const where = {};
    if (workshop_id) where.workshop_id = workshop_id;

    const services = await Service.findAll({
      where,
      include: ['workshop'],
      order: [['name', 'ASC']]
    });

    res.json({ success: true, services });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createService = async (req, res) => {
  try {
    const { workshop_id, name, description, price, duration } = req.body;

    const workshop = await Workshop.findByPk(workshop_id);
    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }

    if (workshop.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const service = await Service.create({
      workshop_id,
      name,
      description,
      price,
      duration
    });

    res.status(201).json({ success: true, service });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Bookings
const getBookings = async (req, res) => {
  try {
    let where = {};
    if (req.user.role === 'customer') {
      where.user_id = req.user.id;
    } else if (req.user.role === 'workshop') {
      const workshop = await Workshop.findOne({ where: { user_id: req.user.id } });
      where.workshop_id = workshop?.id;
    }

    const bookings = await Booking.findAll({
      where,
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: Workshop, as: 'workshop' },
        { model: Vehicle, as: 'vehicle' },
        { model: Service, as: 'service' }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createBooking = async (req, res) => {
  try {
    const {
      workshop_id,
      vehicle_id,
      service_id,
      date,
      time,
      problem_description,
      notes
    } = req.body;

    const service = await Service.findByPk(service_id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    const booking = await Booking.create({
      user_id: req.user.id,
      workshop_id,
      vehicle_id,
      service_id,
      date,
      time,
      problem_description,
      notes,
      total_price: service.price,
      status: 'pending'
    });

    // Send notification to workshop
    const workshop = await Workshop.findByPk(workshop_id);
    await Notification.create({
      user_id: workshop.user_id,
      title: 'New Booking Request',
      message: `A new booking request has been received from ${req.user.name}`,
      type: 'booking'
    });

    res.status(201).json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const booking = await Booking.findByPk(id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check authorization
    const workshop = await Workshop.findOne({ where: { user_id: req.user.id } });
    if (req.user.role === 'workshop' && booking.workshop_id !== workshop?.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    booking.status = status;
    await booking.save();

    // Send notification to customer
    await Notification.create({
      user_id: booking.user_id,
      title: 'Booking Status Updated',
      message: `Your booking status has been updated to ${status}`,
      type: 'booking'
    });

    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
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
};