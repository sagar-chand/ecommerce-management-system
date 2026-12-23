const { body } = require('express-validator');

const categoryValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required').isLength({ max: 80 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 500 }),
  body('isActive').optional().isBoolean(),
];

const optionalUrlArray = () =>
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array')
    .bail()
    .custom((images) => images.every((image) => typeof image === 'string'));

const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required').isLength({ max: 160 }),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 5000 }),
  body('price').isFloat({ min: 0 }).withMessage('Price must be zero or greater'),
  body('compareAtPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('category').isMongoId().withMessage('A valid category is required'),
  body('brand').optional().trim().isLength({ max: 100 }),
  body('stock')
    .if((value, { req }) => value === undefined && req.body.countInStock === undefined)
    .notEmpty()
    .withMessage('Stock or countInStock is required'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be zero or greater'),
  body('countInStock').optional().isInt({ min: 0 }).withMessage('countInStock must be zero or greater'),
  optionalUrlArray(),
  body('image').optional().isString(),
  body('isActive').optional().isBoolean(),
];

const productUpdateValidation = [
  body('name').optional().trim().notEmpty().isLength({ max: 160 }),
  body('description').optional().trim().notEmpty().isLength({ max: 5000 }),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be zero or greater'),
  body('compareAtPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('category').optional().isMongoId().withMessage('A valid category is required'),
  body('brand').optional().trim().isLength({ max: 100 }),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be zero or greater'),
  body('countInStock').optional().isInt({ min: 0 }).withMessage('countInStock must be zero or greater'),
  optionalUrlArray(),
  body('image').optional().isString(),
  body('isActive').optional().isBoolean(),
];

module.exports = { categoryValidation, productValidation, productUpdateValidation };
