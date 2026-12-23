const env = require('../config/env');

const errorMiddleware = (error, request, response, next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal server error';

  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    statusCode = 400;
    message = 'Malformed JSON request body';
  }

  if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier';
  }

  if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body is too large';
  }

  if (error.code === 11000) {
    statusCode = 409;
    const field = Object.keys(error.keyValue || {})[0] || 'field';
    message = `${field} already exists`;
  }

  const payload = {
    success: false,
    message,
  };

  if (error.errors) {
    payload.errors = error.errors;
  }

  if (env.nodeEnv === 'development') {
    payload.stack = error.stack;
  }

  response.status(statusCode).json(payload);
};

module.exports = errorMiddleware;
