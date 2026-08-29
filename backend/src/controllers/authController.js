const jwt = require('jsonwebtoken');
const { User, Seller, Workshop, Driver, Notification } = require('../models');
const { generateToken } = require('../utils/generateToken');

const register = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: role || 'customer'
    });

    // ✅ CREATE ROLE-SPECIFIC PROFILE
    if (role === 'seller') {
      await Seller.create({
        user_id: user.id,
        shop_name: `${name}'s Shop`,
        description: 'Welcome to my shop!',
        location: '',
        address: '',
        business_license: '',
        is_verified: false,
        rating: 0,
        total_reviews: 0,
        completed_orders: 0
      });
      console.log(`✅ Seller profile created for user: ${user.id}`);
    } else if (role === 'workshop') {
      await Workshop.create({
        user_id: user.id,
        name: `${name}'s Workshop`,
        description: 'Welcome to my workshop!',
        location: '',
        address: '',
        phone: '',
        working_hours: {},
        is_verified: false,
        rating: 0,
        total_reviews: 0,
        completed_services: 0
      });
      console.log(`✅ Workshop profile created for user: ${user.id}`);
    } else if (role === 'driver') {
      await Driver.create({
        user_id: user.id,
        vehicle_type: '',
        license_number: '',
        transport_company: '',
        is_verified: false,
        rating: 0,
        total_reviews: 0,
        completed_transports: 0,
        is_available: true
      });
      console.log(`✅ Driver profile created for user: ${user.id}`);
    }

    // Generate token
    const token = generateToken(user.id);

    // Create welcome notification
    await Notification.create({
      user_id: user.id,
      title: 'Welcome!',
      message: `Welcome to Automotive Platform, ${user.name}!`,
      type: 'registration'
    });

    // Fetch user with profile
    const userWithProfile = await User.findByPk(user.id, {
      attributes: { exclude: ['password'] },
      include: [
        { model: Seller, as: 'seller' },
        { model: Workshop, as: 'workshop' },
        { model: Driver, as: 'driver' }
      ]
    });

    res.status(201).json({
      success: true,
      message: `${role || 'Customer'} account created successfully!`,
      token,
      user: userWithProfile
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      where: { email },
      include: [
        { model: Seller, as: 'seller' },
        { model: Workshop, as: 'workshop' },
        { model: Driver, as: 'driver' }
      ]
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'Account is suspended' });
    }

    const token = generateToken(user.id);

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        is_verified: user.is_verified,
        seller: user.seller,
        workshop: user.workshop,
        driver: user.driver
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: error.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      include: [
        { model: Seller, as: 'seller' },
        { model: Workshop, as: 'workshop' },
        { model: Driver, as: 'driver' }
      ]
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ success: true, user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (phone) user.phone = phone;

    await user.save();

    // Fetch updated user with profile
    const updatedUser = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      include: [
        { model: Seller, as: 'seller' },
        { model: Workshop, as: 'workshop' },
        { model: Driver, as: 'driver' }
      ]
    });

    res.json({
      success: true,
      user: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: error.message });
  }
};

const changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isPasswordValid = await user.comparePassword(current_password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    user.password = new_password;
    await user.save();

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword
};