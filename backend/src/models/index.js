const { sequelize } = require('../config/database');
const User = require('./User');
const Vehicle = require('./Vehicle');
const Brand = require('./Brand');
const Category = require('./Category');
const Product = require('./Product');
const ProductImage = require('./ProductImage');
const Seller = require('./Seller');
const Workshop = require('./Workshop');
const Service = require('./Service');
const Booking = require('./Booking');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Driver = require('./Driver');
const TransportRequest = require('./TransportRequest');
const Payment = require('./Payment');
const Review = require('./Review');
const Notification = require('./Notification');
const AdminLog = require('./AdminLog');

// Define associations
// User - Vehicle
User.hasMany(Vehicle, { foreignKey: 'user_id', as: 'vehicles' });
Vehicle.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User - Seller
User.hasOne(Seller, { foreignKey: 'user_id', as: 'seller' });
Seller.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User - Workshop
User.hasOne(Workshop, { foreignKey: 'user_id', as: 'workshop' });
Workshop.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User - Driver
User.hasOne(Driver, { foreignKey: 'user_id', as: 'driver' });
Driver.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Brand - Vehicle
Brand.hasMany(Vehicle, { foreignKey: 'brand_id', as: 'vehicles' });
Vehicle.belongsTo(Brand, { foreignKey: 'brand_id', as: 'brand' });

// Category - Product
Category.hasMany(Product, { foreignKey: 'category_id', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

// Brand - Product
Brand.hasMany(Product, { foreignKey: 'brand_id', as: 'products' });
Product.belongsTo(Brand, { foreignKey: 'brand_id', as: 'brand' });

// Seller - Product
Seller.hasMany(Product, { foreignKey: 'seller_id', as: 'products' });
Product.belongsTo(Seller, { foreignKey: 'seller_id', as: 'seller' });

// Product - ProductImage
Product.hasMany(ProductImage, { foreignKey: 'product_id', as: 'images' });
ProductImage.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// Workshop - Service
Workshop.hasMany(Service, { foreignKey: 'workshop_id', as: 'services' });
Service.belongsTo(Workshop, { foreignKey: 'workshop_id', as: 'workshop' });

// Workshop - Booking
Workshop.hasMany(Booking, { foreignKey: 'workshop_id', as: 'bookings' });
Booking.belongsTo(Workshop, { foreignKey: 'workshop_id', as: 'workshop' });

// User - Booking
User.hasMany(Booking, { foreignKey: 'user_id', as: 'bookings' });
Booking.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Vehicle - Booking
Vehicle.hasMany(Booking, { foreignKey: 'vehicle_id', as: 'bookings' });
Booking.belongsTo(Vehicle, { foreignKey: 'vehicle_id', as: 'vehicle' });

// Service - Booking
Service.hasMany(Booking, { foreignKey: 'service_id', as: 'bookings' });
Booking.belongsTo(Service, { foreignKey: 'service_id', as: 'service' });

// User - Order
User.hasMany(Order, { foreignKey: 'user_id', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Seller - Order
Seller.hasMany(Order, { foreignKey: 'seller_id', as: 'orders' });
Order.belongsTo(Seller, { foreignKey: 'seller_id', as: 'seller' });

// Order - OrderItem
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

// Product - OrderItem
Product.hasMany(OrderItem, { foreignKey: 'product_id', as: 'order_items' });
OrderItem.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// Driver - TransportRequest
Driver.hasMany(TransportRequest, { foreignKey: 'driver_id', as: 'transports' });
TransportRequest.belongsTo(Driver, { foreignKey: 'driver_id', as: 'driver' });

// User - TransportRequest
User.hasMany(TransportRequest, { foreignKey: 'user_id', as: 'transport_requests' });
TransportRequest.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Vehicle - TransportRequest
Vehicle.hasMany(TransportRequest, { foreignKey: 'vehicle_id', as: 'transport_requests' });
TransportRequest.belongsTo(Vehicle, { foreignKey: 'vehicle_id', as: 'vehicle' });

// Order - Payment
Order.hasOne(Payment, { foreignKey: 'order_id', as: 'payment' });
Payment.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

// Booking - Payment
Booking.hasOne(Payment, { foreignKey: 'booking_id', as: 'payment' });
Payment.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });

// TransportRequest - Payment
TransportRequest.hasOne(Payment, { foreignKey: 'transport_id', as: 'payment' });
Payment.belongsTo(TransportRequest, { foreignKey: 'transport_id', as: 'transport' });

// User - Review (as reviewer)
User.hasMany(Review, { foreignKey: 'user_id', as: 'reviews' });
Review.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Product - Review
Product.hasMany(Review, { foreignKey: 'product_id', as: 'reviews' });
Review.belongsTo(Product, { foreignKey: 'product_id', as: 'product' });

// Workshop - Review
Workshop.hasMany(Review, { foreignKey: 'workshop_id', as: 'reviews' });
Review.belongsTo(Workshop, { foreignKey: 'workshop_id', as: 'workshop' });

// Driver - Review
Driver.hasMany(Review, { foreignKey: 'driver_id', as: 'reviews' });
Review.belongsTo(Driver, { foreignKey: 'driver_id', as: 'driver' });

// User - Notification
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// AdminLog - User
User.hasMany(AdminLog, { foreignKey: 'admin_id', as: 'admin_logs' });
AdminLog.belongsTo(User, { foreignKey: 'admin_id', as: 'admin' });

module.exports = {
  sequelize,
  User,
  Vehicle,
  Brand,
  Category,
  Product,
  ProductImage,
  Seller,
  Workshop,
  Service,
  Booking,
  Order,
  OrderItem,
  Driver,
  TransportRequest,
  Payment,
  Review,
  Notification,
  AdminLog
};