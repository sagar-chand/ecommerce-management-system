const sendSuccess = (response, statusCode, message, data = null) =>
  response.status(statusCode).json({
    success: true,
    message,
    data,
  });

module.exports = { sendSuccess };
