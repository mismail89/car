const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  },
  define: {
    timestamps: true,
    underscored: true,
    freezeTableName: true
  },
  // Completely disable sync
  sync: false
});

// Override sync method to prevent accidental calls
sequelize.sync = async () => {
  console.warn('⚠️ Sequelize sync is disabled. Tables must be created manually.');
  return Promise.resolve();
};

module.exports = { sequelize };