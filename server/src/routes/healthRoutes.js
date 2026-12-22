const express = require('express');

const router = express.Router();

router.get('/', (request, response) => {
  response.status(200).json({
    success: true,
    message: 'API is healthy',
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
    },
  });
});

module.exports = router;
