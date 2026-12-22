const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeMiddleware = require('../middleware/authorizeMiddleware');
const dashboardController = require('../controllers/dashboardController');

const router = express.Router();

router.use(authMiddleware, authorizeMiddleware('admin'));
router.get('/stats', dashboardController.getDashboardStats);
router.get('/customers', dashboardController.getCustomers);
router.patch('/customers/:id/status', dashboardController.updateCustomerStatus);
router.patch('/products/:id/inventory', dashboardController.updateInventory);

module.exports = router;
