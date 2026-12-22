const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeMiddleware = require('../middleware/authorizeMiddleware');

const router = express.Router();

router.get(
  '/admin-check',
  authMiddleware,
  authorizeMiddleware('admin'),
  (request, response) => {
    response.status(200).json({
      success: true,
      message: 'Admin access granted',
      data: { user: request.user },
    });
  },
);

module.exports = router;
