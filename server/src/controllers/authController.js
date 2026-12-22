const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

const buildAuthResponse = (user) => ({
  token: generateToken(user._id),
  user,
});

const register = asyncHandler(async (request, response) => {
  const { name, email, password } = request.body;
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, 'Email already registered');
  }

  const user = await User.create({ name, email, password, role: 'customer' });

  response.status(201).json({
    success: true,
    message: 'Registration successful',
    data: buildAuthResponse(user),
  });
});

const login = asyncHandler(async (request, response) => {
  const { email, password } = request.body;
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Account is inactive');
  }

  response.status(200).json({
    success: true,
    message: 'Login successful',
    data: buildAuthResponse(user),
  });
});

const getCurrentUser = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    message: 'Authenticated user',
    data: { user: request.user },
  });
});

module.exports = { register, login, getCurrentUser };
