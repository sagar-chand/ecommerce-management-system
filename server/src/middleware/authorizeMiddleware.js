const ApiError = require('../utils/ApiError');

const authorizeMiddleware = (...allowedRoles) => (request, response, next) => {
  if (!request.user || !allowedRoles.includes(request.user.role)) {
    next(new ApiError(403, 'You do not have permission to perform this action'));
    return;
  }

  next();
};

module.exports = authorizeMiddleware;
