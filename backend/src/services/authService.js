const { User } = require('../models');
const { hashPassword, comparePassword } = require('../utils/hashPassword');
const generateToken = require('../utils/generateToken');

const register = async ({ name, email, phone, password, role = 'customer' }) => {
  const exists = await User.findOne({ where: { email } });
  if (exists) {
    const error = new Error('Email is already registered.');
    error.statusCode = 409;
    throw error;
  }

  const user = await User.create({
    name,
    email,
    phone,
    password: await hashPassword(password),
    role: role === 'admin' ? 'customer' : role,
  });

  return {
    user: user.toJSON(),
    token: generateToken(user.id),
  };
};

const login = async (email, password) => {
  const user = await User.findOne({ where: { email } });

  if (!user || !(await comparePassword(password, user.password))) {
    const error = new Error('Invalid email or password.');
    error.statusCode = 401;
    throw error;
  }

  if (!user.isActive) {
    const error = new Error('Account is inactive.');
    error.statusCode = 403;
    throw error;
  }

  return { user: user.toJSON(), token: generateToken(user.id) };
};

module.exports = { register, login };
