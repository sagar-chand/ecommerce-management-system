const express = require('express');
const orderController = require('../controllers/orderController');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeMiddleware = require('../middleware/authorizeMiddleware');

const router = express.Router();

router.use(authMiddleware);
router.post('/', orderController.createOrder);
router.get('/my', orderController.getMyOrders);
router.get('/my/:id', orderController.getMyOrder);
router.post('/:id/payment/mock', orderController.completeMockPayment);
router.get('/', authorizeMiddleware('admin'), orderController.getAllOrders);
router.patch('/:id/status', authorizeMiddleware('admin'), orderController.updateOrderStatus);

module.exports = router;
