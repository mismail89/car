const { Seller, User, Notification } = require('../models');

// Create seller profile (for users who registered as customer)
const createSellerProfile = async (req, res) => {
  try {
    const { shop_name, description, location, address, business_license } = req.body;

    // Check if user already has a seller profile
    const existingSeller = await Seller.findOne({ where: { user_id: req.user.id } });
    if (existingSeller) {
      return res.status(400).json({
        success: false,
        message: 'You already have a seller profile'
      });
    }

    const seller = await Seller.create({
      user_id: req.user.id,
      shop_name: shop_name || `${req.user.name}'s Shop`,
      description: description || 'Welcome to my shop!',
      location: location || '',
      address: address || '',
      business_license: business_license || '',
      is_verified: false,
      rating: 0,
      total_reviews: 0,
      completed_orders: 0
    });

    // Update user role if needed
    if (req.user.role !== 'seller') {
      await User.update({ role: 'seller' }, { where: { id: req.user.id } });
    }

    // Send notification
    await Notification.create({
      user_id: req.user.id,
      title: 'Seller Profile Created',
      message: 'Your seller profile has been created successfully! You can now add products.',
      type: 'profile'
    });

    // Fetch updated user with seller profile
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      include: [{ model: Seller, as: 'seller' }]
    });

    res.status(201).json({
      success: true,
      message: 'Seller profile created successfully',
      user,
      seller
    });
  } catch (error) {
    console.error('Error creating seller profile:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get seller profile
const getSellerProfile = async (req, res) => {
  try {
    const seller = await Seller.findOne({
      where: { user_id: req.user.id },
      include: [{ model: User, as: 'user', attributes: { exclude: ['password'] } }]
    });

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'No seller profile found. Please create one first.'
      });
    }

    res.json({ success: true, profile: seller });
  } catch (error) {
    console.error('Error fetching seller profile:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update seller profile
const updateSellerProfile = async (req, res) => {
  try {
    const seller = await Seller.findOne({ where: { user_id: req.user.id } });

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'No seller profile found'
      });
    }

    const { shop_name, description, location, address, business_license } = req.body;

    await seller.update({
      shop_name: shop_name || seller.shop_name,
      description: description || seller.description,
      location: location || seller.location,
      address: address || seller.address,
      business_license: business_license || seller.business_license
    });

    res.json({
      success: true,
      message: 'Seller profile updated successfully',
      profile: seller
    });
  } catch (error) {
    console.error('Error updating seller profile:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get seller stats
const getSellerStats = async (req, res) => {
  try {
    const seller = await Seller.findOne({ where: { user_id: req.user.id } });

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: 'No seller profile found'
      });
    }

    const stats = {
      total_products: await Product.count({ where: { seller_id: seller.id } }),
      total_orders: await Order.count({ where: { seller_id: seller.id } }),
      total_sales: await Order.sum('total_amount', {
        where: { seller_id: seller.id, status: 'delivered' }
      }),
      revenue: await Order.sum('total_amount', {
        where: { seller_id: seller.id, status: 'delivered' }
      }),
      pending_orders: await Order.count({
        where: { seller_id: seller.id, status: 'pending' }
      }),
      completed_orders: seller.completed_orders || 0,
      rating: seller.rating || 0,
      total_reviews: seller.total_reviews || 0
    };

    res.json({ success: true, stats });
  } catch (error) {
    console.error('Error fetching seller stats:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createSellerProfile,
  getSellerProfile,
  updateSellerProfile,
  getSellerStats
};