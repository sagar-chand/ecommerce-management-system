const express = require('express');
const productController = require('../controllers/productController');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeMiddleware = require('../middleware/authorizeMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const { productValidation } = require('../validators/catalogValidators');

const router = express.Router();

router.get('/', productController.listProducts);
router.get('/:id', productController.getProduct);
router.post(
  '/',
  authMiddleware,
  authorizeMiddleware('admin'),
  productValidation,
  validateMiddleware,
  productController.createProduct,
);
router.put(
  '/:id',
  authMiddleware,
  authorizeMiddleware('admin'),
  productValidation,
  validateMiddleware,
  productController.updateProduct,
);
router.delete('/:id', authMiddleware, authorizeMiddleware('admin'), productController.deleteProduct);

module.exports = router;
