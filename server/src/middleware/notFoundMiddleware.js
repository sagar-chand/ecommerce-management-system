const ApiError = require('../utils/ApiError');

const notFoundMiddleware = (request, response, next) => {
  next(new ApiError(404, `Route ${request.method} ${request.originalUrl} not found`));
};

module.exports = notFoundMiddleware;
