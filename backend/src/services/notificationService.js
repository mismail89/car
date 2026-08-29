const { Notification } = require('../models');

const createNotification = async ({ userId, title, message, type = 'system' }) =>
  Notification.create({ userId, title, message, type });

const getUserNotifications = (userId) =>
  Notification.findAll({
    where: { userId },
    order: [['createdAt', 'DESC']],
  });

const markAsRead = async (id, userId) => {
  const notification = await Notification.findOne({ where: { id, userId } });
  if (!notification) return null;
  notification.isRead = true;
  await notification.save();
  return notification;
};

module.exports = { createNotification, getUserNotifications, markAsRead };
