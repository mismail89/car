const { sequelize } = require('../config/database');
const {
  User,
  Product,
  Order,
  Workshop,
  Driver,
  TransportRequest,
  Booking,
  AdminLog,
  Seller,
  Review,
  Payment,
  OrderItem,
  ProductImage,
  Category,
  Brand
} = require('../models');
const { Op } = require('sequelize');

// ============================================
// DASHBOARD FUNCTIONS
// ============================================

// Get dashboard stats
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalSellers,
      totalWorkshops,
      totalDrivers,
      totalProducts,
      totalOrders,
      totalBookings,
      totalTransports,
      pendingOrders,
      pendingBookings,
      pendingTransports,
      pendingSellers,
      pendingWorkshops,
      pendingDrivers,
      revenueResult
    ] = await Promise.all([
      User.count(),
      User.count({ where: { role: 'seller' } }),
      Workshop.count(),
      Driver.count(),
      Product.count(),
      Order.count(),
      Booking.count(),
      TransportRequest.count(),
      Order.count({ where: { status: 'pending' } }),
      Booking.count({ where: { status: 'pending' } }),
      TransportRequest.count({ where: { status: 'pending' } }),
      User.count({ where: { role: 'seller', is_verified: false } }),
      Workshop.count({ where: { is_verified: false } }),
      Driver.count({ where: { is_verified: false } }),
      Order.sum('total_amount', { where: { status: 'delivered' } })
    ]);

    res.json({
      success: true,
      stats: {
        total_users: totalUsers,
        total_sellers: totalSellers,
        total_workshops: totalWorkshops,
        total_drivers: totalDrivers,
        total_products: totalProducts,
        total_orders: totalOrders,
        total_bookings: totalBookings,
        total_transports: totalTransports,
        pending_orders: pendingOrders,
        pending_bookings: pendingBookings,
        pending_transports: pendingTransports,
        pending_sellers: pendingSellers,
        pending_workshops: pendingWorkshops,
        pending_drivers: pendingDrivers,
        total_revenue: revenueResult || 0
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get recent activities
const getRecentActivities = async (req, res) => {
  try {
    const activities = [];

    // Get recent orders
    const recentOrders = await Order.findAll({
      limit: 5,
      order: [['created_at', 'DESC']],
      include: [{ model: User, as: 'user' }]
    });

    recentOrders.forEach(order => {
      activities.push({
        action: 'New Order',
        details: `Order #${order.order_number} by ${order.user?.name || 'Customer'}`,
        time: order.created_at
      });
    });

    // Get recent registrations
    const recentUsers = await User.findAll({
      limit: 5,
      order: [['created_at', 'DESC']]
    });

    recentUsers.forEach(user => {
      activities.push({
        action: 'New Registration',
        details: `${user.name} joined as ${user.role}`,
        time: user.created_at
      });
    });

    // Get recent products
    const recentProducts = await Product.findAll({
      limit: 3,
      order: [['created_at', 'DESC']],
      include: [{ model: Seller, as: 'seller' }]
    });

    recentProducts.forEach(product => {
      activities.push({
        action: 'New Product',
        details: `${product.name} added by ${product.seller?.shop_name || 'Unknown'}`,
        time: product.created_at
      });
    });

    // Sort by time and limit
    activities.sort((a, b) => new Date(b.time) - new Date(a.time));

    res.json({
      success: true,
      activities: activities.slice(0, 10)
    });
  } catch (error) {
    console.error('Error fetching activities:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get reports
const getReports = async (req, res) => {
  try {
    const { period = 'month' } = req.query;

    // Calculate date range
    const now = new Date();
    let startDate = new Date();

    if (period === 'week') {
      startDate.setDate(now.getDate() - 7);
    } else if (period === 'month') {
      startDate.setMonth(now.getMonth() - 1);
    } else if (period === 'year') {
      startDate.setFullYear(now.getFullYear() - 1);
    }

    // Get daily sales
    const dailySales = await Order.findAll({
      attributes: [
        [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
        [sequelize.fn('SUM', sequelize.col('total_amount')), 'total']
      ],
      where: {
        created_at: { [Op.gte]: startDate },
        status: 'delivered'
      },
      group: [sequelize.fn('DATE', sequelize.col('created_at'))],
      order: [[sequelize.fn('DATE', sequelize.col('created_at')), 'DESC']],
      limit: 7,
      raw: true
    });

    // Get monthly sales
    const monthlySales = await Order.findAll({
      attributes: [
        [sequelize.fn('DATE_TRUNC', 'month', sequelize.col('created_at')), 'month'],
        [sequelize.fn('SUM', sequelize.col('total_amount')), 'total']
      ],
      where: {
        created_at: { [Op.gte]: startDate },
        status: 'delivered'
      },
      group: [sequelize.fn('DATE_TRUNC', 'month', sequelize.col('created_at'))],
      order: [[sequelize.fn('DATE_TRUNC', 'month', sequelize.col('created_at')), 'DESC']],
      limit: 6,
      raw: true
    });

    // Get top products
    const topProducts = await OrderItem.findAll({
      attributes: [
        'product_id',
        [sequelize.fn('SUM', sequelize.col('quantity')), 'total_sold']
      ],
      include: [{
        model: Product,
        as: 'product',
        attributes: ['id', 'name']
      }],
      group: ['product_id', 'product.id', 'product.name'],
      order: [[sequelize.fn('SUM', sequelize.col('quantity')), 'DESC']],
      limit: 5,
      raw: true,
      nest: true
    });

    // Get customer growth
    const customerGrowth = await User.findAll({
      attributes: [
        [sequelize.fn('DATE_TRUNC', 'month', sequelize.col('created_at')), 'month'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where: {
        created_at: { [Op.gte]: startDate },
        role: 'customer'
      },
      group: [sequelize.fn('DATE_TRUNC', 'month', sequelize.col('created_at'))],
      order: [[sequelize.fn('DATE_TRUNC', 'month', sequelize.col('created_at')), 'DESC']],
      limit: 6,
      raw: true
    });

    // Calculate totals
    const totalRevenue = await Order.sum('total_amount', {
      where: { status: 'delivered', created_at: { [Op.gte]: startDate } }
    });

    const totalOrders = await Order.count({
      where: { created_at: { [Op.gte]: startDate } }
    });

    const activeUsers = await User.count({
      where: {
        status: 'active'
      }
    });

    const platformCommission = (totalRevenue || 0) * 0.05;

    res.json({
      success: true,
      daily_sales: dailySales || [],
      monthly_sales: monthlySales || [],
      top_products: topProducts || [],
      customer_growth: customerGrowth || [],
      total_revenue: totalRevenue || 0,
      total_orders: totalOrders || 0,
      active_users: activeUsers || 0,
      platform_commission: platformCommission || 0
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// USER MANAGEMENT FUNCTIONS
// ============================================

// Get users with filters
const getUsers = async (req, res) => {
  try {
    const { role, status, search, limit = 100, offset = 0 } = req.query;
    const where = {};

    if (role) where.role = role;
    if (status) where.status = status;
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const users = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      users: users.rows,
      total: users.count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update user status
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Cannot modify admin user' });
    }

    user.status = status;
    await user.save();

    res.json({ success: true, message: `User status updated to ${status}` });
  } catch (error) {
    console.error('Error updating user status:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Verify user
const verifyUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_verified } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.is_verified = is_verified;
    await user.save();

    res.json({ success: true, message: `User verification updated to ${is_verified}` });
  } catch (error) {
    console.error('Error verifying user:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Cannot delete admin user' });
    }

    await user.destroy();

    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// PRODUCT MANAGEMENT FUNCTIONS
// ============================================

// Get products with filters
const getProducts = async (req, res) => {
  try {
    const { search, category, brand, is_approved, limit = 50, offset = 0 } = req.query;
    const where = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { part_number: { [Op.iLike]: `%${search}%` } }
      ];
    }
    if (category) where.category_id = category;
    if (brand) where.brand_id = brand;
    if (is_approved !== undefined && is_approved !== '') {
      where.is_approved = is_approved === 'true';
    }

    const products = await Product.findAndCountAll({
      where,
      include: [
        { model: Category, as: 'category' },
        { model: Brand, as: 'brand' },
        { model: ProductImage, as: 'images' },
        { model: Seller, as: 'seller', include: ['user'] }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      products: products.rows,
      total: products.count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Approve product
const approveProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_approved } = req.body;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    product.is_approved = is_approved;
    await product.save();

    res.json({
      success: true,
      message: `Product ${is_approved ? 'approved' : 'unapproved'} successfully`,
      product
    });
  } catch (error) {
    console.error('Error approving product:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete product
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Delete product images first
    await ProductImage.destroy({ where: { product_id: product.id } });
    await product.destroy();

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// ORDER MANAGEMENT FUNCTIONS
// ============================================

// Get orders with filters
const getOrders = async (req, res) => {
  try {
    const { status, search, limit = 50, offset = 0 } = req.query;
    const where = {};

    if (status && status !== 'all') where.status = status;
    if (search) {
      where[Op.or] = [
        { order_number: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const orders = await Order.findAndCountAll({
      where,
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: Seller, as: 'seller', include: ['user'] },
        { model: OrderItem, as: 'items', include: ['product'] }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      orders: orders.rows,
      total: orders.count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.status = status;
    if (status === 'delivered') {
      order.delivered_at = new Date();
    }
    await order.save();

    res.json({ success: true, message: `Order status updated to ${status}` });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete order
const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findByPk(id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Delete order items first
    await OrderItem.destroy({ where: { order_id: order.id } });
    await order.destroy();

    res.json({ success: true, message: 'Order deleted successfully' });
  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// WORKSHOP MANAGEMENT FUNCTIONS
// ============================================

// Get workshops with filters
const getWorkshops = async (req, res) => {
  try {
    const { is_verified, search, limit = 50, offset = 0 } = req.query;
    const where = {};

    if (is_verified !== undefined && is_verified !== '') {
      where.is_verified = is_verified === 'true';
    }
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { location: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const workshops = await Workshop.findAndCountAll({
      where,
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: Service, as: 'services' }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      workshops: workshops.rows,
      total: workshops.count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Error fetching workshops:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Verify workshop
const verifyWorkshop = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_verified } = req.body;

    const workshop = await Workshop.findByPk(id);
    if (!workshop) {
      return res.status(404).json({ success: false, message: 'Workshop not found' });
    }

    workshop.is_verified = is_verified;
    await workshop.save();

    res.json({
      success: true,
      message: `Workshop ${is_verified ? 'verified' : 'unverified'} successfully`
    });
  } catch (error) {
    console.error('Error verifying workshop:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete workshop
const deleteWorkshop = async (req, res) => {
  try {
    const { id } = req.params;
    const workshop = await Workshop.findByPk(id);

    if (!workshop) {
      return res.status(404).json({ success: false, message: 'Workshop not found' });
    }

    await workshop.destroy();

    res.json({ success: true, message: 'Workshop deleted successfully' });
  } catch (error) {
    console.error('Error deleting workshop:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// DRIVER MANAGEMENT FUNCTIONS
// ============================================

// Get drivers with filters
const getDrivers = async (req, res) => {
  try {
    const { is_verified, is_available, search, limit = 50, offset = 0 } = req.query;
    const where = {};

    if (is_verified !== undefined && is_verified !== '') {
      where.is_verified = is_verified === 'true';
    }
    if (is_available !== undefined && is_available !== '') {
      where.is_available = is_available === 'true';
    }
    if (search) {
      where[Op.or] = [
        { transport_company: { [Op.iLike]: `%${search}%` } },
        { vehicle_type: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const drivers = await Driver.findAndCountAll({
      where,
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      drivers: drivers.rows,
      total: drivers.count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Error fetching drivers:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Verify driver
const verifyDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_verified } = req.body;

    const driver = await Driver.findByPk(id);
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }

    driver.is_verified = is_verified;
    await driver.save();

    res.json({
      success: true,
      message: `Driver ${is_verified ? 'verified' : 'unverified'} successfully`
    });
  } catch (error) {
    console.error('Error verifying driver:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete driver
const deleteDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const driver = await Driver.findByPk(id);

    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }

    await driver.destroy();

    res.json({ success: true, message: 'Driver deleted successfully' });
  } catch (error) {
    console.error('Error deleting driver:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// TRANSPORT MANAGEMENT FUNCTIONS
// ============================================

// Get transport requests with filters
const getTransportRequests = async (req, res) => {
  try {
    const { status, search, limit = 50, offset = 0 } = req.query;
    const where = {};

    if (status && status !== 'all') where.status = status;
    if (search) {
      where[Op.or] = [
        { pickup_location: { [Op.iLike]: `%${search}%` } },
        { destination_location: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const requests = await TransportRequest.findAndCountAll({
      where,
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: Driver, as: 'driver', include: ['user'] },
        { model: Vehicle, as: 'vehicle' }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      requests: requests.rows,
      total: requests.count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Error fetching transport requests:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Assign driver to transport
const assignDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const { driver_id } = req.body;

    const transport = await TransportRequest.findByPk(id);
    if (!transport) {
      return res.status(404).json({ success: false, message: 'Transport request not found' });
    }

    const driver = await Driver.findByPk(driver_id);
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }

    transport.driver_id = driver_id;
    transport.status = 'assigned';
    await transport.save();

    res.json({ success: true, message: 'Driver assigned successfully' });
  } catch (error) {
    console.error('Error assigning driver:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update transport status
const updateTransportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const transport = await TransportRequest.findByPk(id);
    if (!transport) {
      return res.status(404).json({ success: false, message: 'Transport request not found' });
    }

    transport.status = status;
    if (status === 'picked_up') {
      transport.picked_up_at = new Date();
    }
    if (status === 'delivered') {
      transport.delivered_at = new Date();
    }
    await transport.save();

    res.json({ success: true, message: `Transport status updated to ${status}` });
  } catch (error) {
    console.error('Error updating transport status:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// EXPORT ALL FUNCTIONS
// ============================================

module.exports = {
  // Dashboard
  getDashboardStats,
  getRecentActivities,
  getReports,

  // User Management
  getUsers,
  updateUserStatus,
  verifyUser,
  deleteUser,

  // Product Management
  getProducts,
  approveProduct,
  deleteProduct,

  // Order Management
  getOrders,
  updateOrderStatus,
  deleteOrder,

  // Workshop Management
  getWorkshops,
  verifyWorkshop,
  deleteWorkshop,

  // Driver Management
  getDrivers,
  verifyDriver,
  deleteDriver,

  // Transport Management
  getTransportRequests,
  assignDriver,
  updateTransportStatus
};