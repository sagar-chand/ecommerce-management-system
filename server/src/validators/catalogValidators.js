const { body } = require('express-validator');

const categoryValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required').isLength({ max: 80 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('isActive').optional().isBoolean(),
];

const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required').isLength({ max: 160 }),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 5000 }),
  body('price').isFloat({ min: 0 }).withMessage('Price must be zero or greater'),
  body('compareAtPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('category').isMongoId().withMessage('A valid category is required'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be zero or greater'),
  body('images').optional().isArray(),
  body('isActive').optional().isBoolean(),
];

module.exports = { categoryValidation, productValidation };
