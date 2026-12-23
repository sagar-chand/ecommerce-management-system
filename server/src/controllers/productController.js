const Product = require('../models/Product');
const Category = require('../models/Category');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const slugify = require('../utils/slugify');

const normalizeProductInput = (body) => {
  const updates = { ...body };
  if (updates.stock === undefined && updates.countInStock !== undefined) updates.stock = updates.countInStock;
  if (updates.countInStock === undefined && updates.stock !== undefined) updates.countInStock = updates.stock;
  if (updates.images === undefined && updates.image) updates.images = [updates.image];
  if (updates.image === undefined && updates.images?.length) updates.image = updates.images[0];
  return updates;
};

const listProducts = asyncHandler(async (request, response) => {
  const page = Math.max(Number(request.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(request.query.limit) || 12, 1), 100);
  const filter = { isActive: true };

  if (request.query.search) filter.$text = { $search: request.query.search };
  if (request.query.category) filter.category = request.query.category;
  if (request.query.minPrice !== undefined || request.query.maxPrice !== undefined) {
    filter.price = {};
    if (request.query.minPrice !== undefined) filter.price.$gte = Number(request.query.minPrice);
    if (request.query.maxPrice !== undefined) filter.price.$lte = Number(request.query.maxPrice);
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  response.status(200).json({
    success: true,
    message: 'Products retrieved',
    data: products,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

const getProduct = asyncHandler(async (request, response) => {
  const product = await Product.findOne({ _id: request.params.id, isActive: true }).populate(
    'category',
    'name slug',
  );
  if (!product) throw new ApiError(404, 'Product not found');
  response.status(200).json({ success: true, message: 'Product retrieved', data: product });
});

const createProduct = asyncHandler(async (request, response) => {
  const input = normalizeProductInput(request.body);
  const category = await Category.findById(input.category);
  if (!category) throw new ApiError(404, 'Category not found');

  const product = await Product.create({
    ...input,
    slug: slugify(input.slug || input.name),
  });
  await product.populate('category', 'name slug');
  response.status(201).json({ success: true, message: 'Product created', data: product });
});

const updateProduct = asyncHandler(async (request, response) => {
  const updates = normalizeProductInput(request.body);
  if (updates.name && !updates.slug) updates.slug = slugify(updates.name);
  if (updates.category) {
    const category = await Category.findById(updates.category);
    if (!category) throw new ApiError(404, 'Category not found');
  }

  const product = await Product.findByIdAndUpdate(request.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate('category', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found');
  response.status(200).json({ success: true, message: 'Product updated', data: product });
});

const deleteProduct = asyncHandler(async (request, response) => {
  const product = await Product.findByIdAndDelete(request.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  response.status(200).json({ success: true, message: 'Product deleted', data: null });
});

module.exports = { listProducts, getProduct, createProduct, updateProduct, deleteProduct };
