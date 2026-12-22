const express = require('express');
const categoryController = require('../controllers/categoryController');
const authMiddleware = require('../middleware/authMiddleware');
const authorizeMiddleware = require('../middleware/authorizeMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const { categoryValidation } = require('../validators/catalogValidators');

const router = express.Router();

router.get('/', categoryController.listCategories);
router.get('/:id', categoryController.getCategory);
router.post(
  '/',
  authMiddleware,
  authorizeMiddleware('admin'),
  categoryValidation,
  validateMiddleware,
  categoryController.createCategory,
);
router.put(
  '/:id',
  authMiddleware,
  authorizeMiddleware('admin'),
  categoryValidation,
  validateMiddleware,
  categoryController.updateCategory,
);
router.delete('/:id', authMiddleware, authorizeMiddleware('admin'), categoryController.deleteCategory);

module.exports = router;
