const { Order, OrderItem, Product, Seller, User, Notification } = require('../models');
const { sequelize } = require('../config/database');

const getOrders = async (req, res) => {
  try {
    let where = {};
    if (req.user.role === 'customer') {
      where.user_id = req.user.id;
    } else if (req.user.role === 'seller') {
      const seller = await Seller.findOne({ where: { user_id: req.user.id } });
      where.seller_id = seller?.id;
    }

    const orders = await Order.findAll({
      where,
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: OrderItem, as: 'items', include: ['product'] }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findByPk(id, {
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: OrderItem, as: 'items', include: ['product'] }
      ]
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check authorization
    const seller = await Seller.findOne({ where: { user_id: req.user.id } });
    if (req.user.role === 'customer' && order.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (req.user.role === 'seller' && order.seller_id !== seller?.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createOrder = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { items, shipping_address, payment_method, notes } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Order must contain items' });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findByPk(item.product_id, { transaction });
      if (!product) {
        throw new Error(`Product ${item.product_id} not found`);
      }

      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for product ${product.name}`);
      }

      const total = product.price * item.quantity;
      totalAmount += total;

      orderItems.push({
        product_id: product.id,
        quantity: item.quantity,
        price: product.price,
        total
      });

      // Update stock
      product.stock -= item.quantity;
      await product.save({ transaction });
    }

    // Generate order number
    const orderNumber = 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6);

    const order = await Order.create({
      user_id: req.user.id,
      seller_id: orderItems[0].product.seller_id, // For simplicity, assume all items from same seller
      order_number: orderNumber,
      total_amount: totalAmount,
      shipping_address,
      payment_method,
      notes,
      status: 'pending'
    }, { transaction });

    for (const item of orderItems) {
      await OrderItem.create({
        order_id: order.id,
        ...item
      }, { transaction });
    }

    await transaction.commit();

    // Send notification
    await Notification.create({
      user_id: req.user.id,
      title: 'Order Placed',
      message: `Your order #${orderNumber} has been placed successfully.`,
      type: 'order_confirmation'
    });

    const orderWithItems = await Order.findByPk(order.id, {
      include: [{ model: OrderItem, as: 'items', include: ['product'] }]
    });

    res.status(201).json({ success: true, order: orderWithItems });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ message: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check authorization
    const seller = await Seller.findOne({ where: { user_id: req.user.id } });
    if (req.user.role === 'seller' && order.seller_id !== seller?.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    order.status = status;
    if (status === 'delivered') {
      order.delivered_at = new Date();
    }
    await order.save();

    // Send notification
    await Notification.create({
      user_id: order.user_id,
      title: 'Order Status Updated',
      message: `Your order #${order.order_number} is now ${status}`,
      type: 'order_status'
    });

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findByPk(id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (order.status !== 'pending' && order.status !== 'confirmed') {
      return res.status(400).json({ message: 'Order cannot be cancelled at this stage' });
    }

    order.status = 'cancelled';
    await order.save();

    // Restore stock
    const orderItems = await OrderItem.findAll({ where: { order_id: order.id } });
    for (const item of orderItems) {
      const product = await Product.findByPk(item.product_id);
      if (product) {
        product.stock += item.quantity;
        await product.save();
      }
    }

    res.json({ success: true, message: 'Order cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder
};