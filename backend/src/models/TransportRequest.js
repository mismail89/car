const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const TransportRequest = sequelize.define('TransportRequest', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  driver_id: {
    type: DataTypes.UUID,
    allowNull: true
  },
  vehicle_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  pickup_location: {
    type: DataTypes.STRING,
    allowNull: false
  },
  pickup_address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  destination_location: {
    type: DataTypes.STRING,
    allowNull: false
  },
  destination_address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  vehicle_condition: {
    type: DataTypes.ENUM('running', 'not_running', 'damaged', 'accident'),
    defaultValue: 'running'
  },
  date: {
    type: DataTypes.DATE,
    allowNull: false
  },
  time: {
    type: DataTypes.TIME,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('pending', 'assigned', 'accepted', 'picked_up', 'in_transit', 'delivered', 'cancelled'),
    defaultValue: 'pending'
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  pickup_image: {
    type: DataTypes.STRING,
    allowNull: true
  },
  delivery_image: {
    type: DataTypes.STRING,
    allowNull: true
  },
  picked_up_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  delivered_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
});

module.exports = TransportRequest;