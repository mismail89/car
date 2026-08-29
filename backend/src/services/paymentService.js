const { Payment } = require('../models');

const createPayment = async ({ orderId, userId, amount, method }) =>
  Payment.create({
    orderId,
    userId,
    amount,
    method,
    status: 'pending',
  });

const updatePaymentStatus = async (id, status, transactionId = null) => {
  const payment = await Payment.findByPk(id);
  if (!payment) return null;

  payment.status = status;
  if (transactionId) payment.transactionId = transactionId;
  await payment.save();

  return payment;
};

module.exports = { createPayment, updatePaymentStatus };
