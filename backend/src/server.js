const app = require('./app');
const { sequelize } = require('./config/database');
const dotenv = require('dotenv');

dotenv.config();

const PORT = process.env.PORT || 5000;
const isDevelopment = process.env.NODE_ENV === 'development';

const startServer = async () => {
  try {
    // Just test the connection - don't sync
    await sequelize.authenticate();
    console.log('✅ Database connection established');

    // ⚠️ IMPORTANT: Only sync if you want to create/modify tables
    // For production, DO NOT use sync()
    if (isDevelopment && process.env.DB_SYNC === 'true') {
      // This will create tables if they don't exist
      // Use { force: true } to drop and recreate (DANGEROUS - loses data)
      // Use { alter: true } to update schema (safer but still risky)
      await sequelize.sync({ alter: true });
      console.log('✅ Database schema synced (development)');
    } else {
      console.log('✅ Running without schema sync (tables must exist)');
    }

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📊 Database: ${process.env.DB_NAME || 'Neon PostgreSQL'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();