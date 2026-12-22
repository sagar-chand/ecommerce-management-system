const Category = require('../models/Category');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const slugify = require('../utils/slugify');

const listCategories = asyncHandler(async (request, response) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  response.status(200).json({ success: true, message: 'Categories retrieved', data: categories });
});

const getCategory = asyncHandler(async (request, response) => {
  const category = await Category.findById(request.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  response.status(200).json({ success: true, message: 'Category retrieved', data: category });
});

const createCategory = asyncHandler(async (request, response) => {
  const category = await Category.create({
    ...request.body,
    slug: slugify(request.body.slug || request.body.name),
  });
  response.status(201).json({ success: true, message: 'Category created', data: category });
});

const updateCategory = asyncHandler(async (request, response) => {
  const updates = { ...request.body };
  if (updates.name && !updates.slug) updates.slug = slugify(updates.name);

  const category = await Category.findByIdAndUpdate(request.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!category) throw new ApiError(404, 'Category not found');
  response.status(200).json({ success: true, message: 'Category updated', data: category });
});

const deleteCategory = asyncHandler(async (request, response) => {
  const productsCount = await Product.countDocuments({ category: request.params.id });
  if (productsCount > 0) {
    throw new ApiError(409, 'Category cannot be deleted while products are assigned to it');
  }

  const category = await Category.findByIdAndDelete(request.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  response.status(200).json({ success: true, message: 'Category deleted', data: null });
});

module.exports = { listCategories, getCategory, createCategory, updateCategory, deleteCategory };
