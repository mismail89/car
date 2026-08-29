const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const dotenv = require('dotenv');
const { limiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const adminAuthRoutes = require('./routes/adminAuthRoutes');
dotenv.config();

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(limiter);

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ============================================
// REGISTER ALL ROUTES HERE
// ============================================
// Admin Authentication Routes (separate from main auth)
app.use('/api/admin/auth', adminAuthRoutes);

// Your existing routes...
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
// Auth Routes
app.use('/api/auth', require('./routes/authRoutes'));

// User Routes
app.use('/api/users', require('./routes/userRoutes'));

// Product Routes - THIS IS WHERE YOUR PRODUCT ROUTES GO
app.use('/api/products', require('./routes/productRoutes'));

// Order Routes
app.use('/api/orders', require('./routes/orderRoutes'));

// Workshop Routes
app.use('/api/workshops', require('./routes/workshopRoutes'));

// Driver Routes
app.use('/api/drivers', require('./routes/driverRoutes'));

// Transport Routes
app.use('/api/transport', require('./routes/transportRoutes'));

// Admin Routes
app.use('/api/admin', require('./routes/adminRoutes'));

// Vehicle Routes
app.use('/api/vehicles', require('./routes/vehicleRoutes'));

// Brand Routes
app.use('/api/brands', require('./routes/brandRoutes'));

// Category Routes
app.use('/api/categories', require('./routes/categoryRoutes'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

module.exports = app;