const jwt = require('jsonwebtoken');
const env = require('../config/env');

const generateToken = (userId) => {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET is required. Configure it in server/.env.');
  }

  return jwt.sign({ sub: userId.toString() }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
};

module.exports = generateToken;
