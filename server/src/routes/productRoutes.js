const express = require('express');
const productController = require('../controllers/productController');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeMiddleware = require('../middleware/authorizeMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const { param } = require('express-validator');
const { productValidation, productUpdateValidation } = require('../validators/catalogValidators');

const router = express.Router();
const productIdValidation = param('id').isMongoId().withMessage('A valid product id is required');

router.get('/', productController.listProducts);
router.get('/:id', productIdValidation, validateMiddleware, productController.getProduct);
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
  productIdValidation,
  productUpdateValidation,
  validateMiddleware,
  productController.updateProduct,
);
router.delete(
  '/:id',
  authMiddleware,
  authorizeMiddleware('admin'),
  productIdValidation,
  validateMiddleware,
  productController.deleteProduct,
);

module.exports = router;
