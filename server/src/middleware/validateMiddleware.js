const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

const validateMiddleware = (request, response, next) => {
  const result = validationResult(request);

  if (!result.isEmpty()) {
    const errors = result.array().map((error) => ({
      field: error.path,
      message: error.msg,
    }));

    const error = new ApiError(400, 'Validation failed');
    error.errors = errors;
    throw error;
  }

  next();
};

module.exports = validateMiddleware;
