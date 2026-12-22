const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const createOrder = asyncHandler(async (request, response) => {
  const address = request.body.shippingAddress || {};
  const requiredAddressFields = ['fullName', 'phone', 'addressLine1', 'city', 'state', 'postalCode', 'country'];
  const missingAddressFields = requiredAddressFields.filter((field) => !address[field]);
  if (missingAddressFields.length > 0) {
    throw new ApiError(400, `Shipping address fields required: ${missingAddressFields.join(', ')}`);
  }
  if (request.body.paymentMethod && request.body.paymentMethod !== 'cod') {
    throw new ApiError(400, 'Only COD payment is supported');
  }

  const cart = await Cart.findOne({ user: request.user._id }).populate(
    'items.product',
    'name price stock isActive',
  );
  if (!cart || cart.items.length === 0) throw new ApiError(400, 'Cart is empty');

  for (const item of cart.items) {
    if (!item.product || !item.product.isActive) {
      throw new ApiError(400, 'One or more cart products are unavailable');
    }
    if (item.quantity > item.product.stock) {
      throw new ApiError(400, `Only ${item.product.stock} units available for ${item.product.name}`);
    }
  }

  const reserved = [];
  for (const item of cart.items) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.product._id, stock: { $gte: item.quantity }, isActive: true },
      { $inc: { stock: -item.quantity } },
      { new: true },
    );
    if (!updated) {
      await Promise.all(
        reserved.map((reservedItem) =>
          Product.updateOne(
            { _id: reservedItem.productId },
            { $inc: { stock: reservedItem.quantity } },
          ),
        ),
      );
      throw new ApiError(409, `Stock changed for ${item.product.name}. Please review your cart.`);
    }
    reserved.push({ productId: item.product._id, quantity: item.quantity });
  }

  const items = cart.items.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    price: item.product.price,
    quantity: item.quantity,
  }));
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = request.body.shippingFee && Number(request.body.shippingFee) >= 0
    ? Number(request.body.shippingFee)
    : 0;

  try {
    const order = await Order.create({
      user: request.user._id,
      items,
      shippingAddress: request.body.shippingAddress,
      subtotal,
      shippingFee,
      total: subtotal + shippingFee,
      paymentMethod: request.body.paymentMethod || 'cod',
    });
    cart.items = [];
    await cart.save();
    await order.populate('items.product', 'name slug');
    response.status(201).json({ success: true, message: 'Order placed', data: order });
  } catch (error) {
    await Promise.all(
      reserved.map((item) =>
        Product.updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } }),
      ),
    );
    throw error;
  }
});

const getMyOrders = asyncHandler(async (request, response) => {
  const orders = await Order.find({ user: request.user._id }).sort({ createdAt: -1 });
  response.status(200).json({ success: true, message: 'Orders retrieved', data: orders });
});

const getMyOrder = asyncHandler(async (request, response) => {
  const order = await Order.findOne({ _id: request.params.id, user: request.user._id });
  if (!order) throw new ApiError(404, 'Order not found');
  response.status(200).json({ success: true, message: 'Order retrieved', data: order });
});

const getAllOrders = asyncHandler(async (request, response) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  response.status(200).json({ success: true, message: 'Orders retrieved', data: orders });
});

const updateOrderStatus = asyncHandler(async (request, response) => {
  const allowedStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!allowedStatuses.includes(request.body.status)) throw new ApiError(400, 'Invalid order status');

  const order = await Order.findByIdAndUpdate(
    request.params.id,
    { status: request.body.status },
    { new: true, runValidators: true },
  );
  if (!order) throw new ApiError(404, 'Order not found');
  response.status(200).json({ success: true, message: 'Order status updated', data: order });
});

module.exports = { createOrder, getMyOrders, getMyOrder, getAllOrders, updateOrderStatus };
