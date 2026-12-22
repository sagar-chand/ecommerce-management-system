const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const asyncHandler = require('../utils/asyncHandler');

const getDashboardStats = asyncHandler(async (request, response) => {
  const [customerCount, productCount, categoryCount, orderCount, lowStockCount, revenue] =
    await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Category.countDocuments(),
      Order.countDocuments(),
      Product.countDocuments({ stock: { $lte: 5 } }),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
    ]);

  response.status(200).json({
    success: true,
    message: 'Dashboard statistics retrieved',
    data: {
      customers: customerCount,
      products: productCount,
      categories: categoryCount,
      orders: orderCount,
      lowStockProducts: lowStockCount,
      revenue: revenue[0]?.total || 0,
    },
  });
});

const getCustomers = asyncHandler(async (request, response) => {
  const customers = await User.find({ role: 'customer' }).sort({ createdAt: -1 });
  response.status(200).json({ success: true, message: 'Customers retrieved', data: customers });
});

const updateCustomerStatus = asyncHandler(async (request, response) => {
  if (typeof request.body.isActive !== 'boolean') {
    return response.status(400).json({ success: false, message: 'isActive must be boolean' });
  }

  const customer = await User.findOneAndUpdate(
    { _id: request.params.id, role: 'customer' },
    { isActive: request.body.isActive },
    { new: true, runValidators: true },
  );
  if (!customer) {
    return response.status(404).json({ success: false, message: 'Customer not found' });
  }

  response.status(200).json({ success: true, message: 'Customer status updated', data: customer });
});

const updateInventory = asyncHandler(async (request, response) => {
  if (!Number.isInteger(request.body.stock) || request.body.stock < 0) {
    return response.status(400).json({ success: false, message: 'Stock must be a non-negative integer' });
  }

  const product = await Product.findByIdAndUpdate(
    request.params.id,
    { stock: request.body.stock },
    { new: true, runValidators: true },
  ).populate('category', 'name slug');
  if (!product) {
    return response.status(404).json({ success: false, message: 'Product not found' });
  }

  response.status(200).json({ success: true, message: 'Inventory updated', data: product });
});

module.exports = { getDashboardStats, getCustomers, updateCustomerStatus, updateInventory };
