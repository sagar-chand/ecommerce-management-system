const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const crypto = require('crypto');

const roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

const deductStock = (productId, quantity) =>
  Product.findOneAndUpdate(
    {
      _id: productId,
      isActive: true,
      stock: { $gte: quantity },
      countInStock: { $gte: quantity },
    },
    [
      {
        $set: {
          stock: { $subtract: ['$stock', quantity] },
          countInStock: { $subtract: ['$countInStock', quantity] },
        },
      },
    ],
    { new: true },
  );

const restoreStock = (productId, quantity) =>
  Product.updateOne(
    { _id: productId },
    [
      {
        $set: {
          stock: { $add: ['$stock', quantity] },
          countInStock: { $add: ['$countInStock', quantity] },
        },
      },
    ],
  );

const submissionFingerprint = (userId, cart, address, paymentMethod) =>
  crypto
    .createHash('sha256')
    .update(JSON.stringify({
      userId: String(userId),
      items: cart.items.map((item) => [String(item.product._id), item.quantity]),
      address,
      paymentMethod,
    }))
    .digest('hex');

const createOrder = asyncHandler(async (request, response) => {
  const address = request.body.shippingAddress || {};
  const requiredAddressFields = ['fullName', 'phone', 'addressLine1', 'city', 'state', 'postalCode', 'country'];
  const missingAddressFields = requiredAddressFields.filter((field) => !address[field]);
  if (missingAddressFields.length > 0) {
    throw new ApiError(400, `Shipping address fields required: ${missingAddressFields.join(', ')}`);
  }
  const paymentMethod = request.body.paymentMethod || 'cod';
  if (!['cod', 'mock', 'sandbox'].includes(paymentMethod)) {
    throw new ApiError(400, 'Invalid payment method');
  }

  const cart = await Cart.findOne({ user: request.user._id }).populate(
    'items.product',
    'name price stock countInStock isActive',
  );
  if (!cart || cart.items.length === 0) throw new ApiError(400, 'Cart is empty');

  for (const item of cart.items) {
    if (!item.product || !item.product.isActive) {
      throw new ApiError(400, 'One or more cart products are unavailable');
    }
    const available = Math.min(
      item.product.stock ?? 0,
      item.product.countInStock ?? item.product.stock ?? 0,
    );
    if (item.quantity > available) {
      throw new ApiError(400, `Only ${available} units available for ${item.product.name}`);
    }
  }

  const suppliedKey = request.headers['x-idempotency-key'] || request.body.submissionKey;
  const submissionKey = suppliedKey
    ? `${request.user._id}:${suppliedKey}`
    : `${request.user._id}:cart:${submissionFingerprint(request.user._id, cart, request.body.shippingAddress, paymentMethod)}`;
  const existing = await Order.findOne({ user: request.user._id, submissionKey });
  if (existing) {
    response.status(200).json({ success: true, message: 'Existing order returned', data: existing });
    return;
  }

  const reserved = [];
  for (const item of cart.items) {
    const updated = await deductStock(item.product._id, item.quantity);
    if (!updated) {
      await Promise.all(
        reserved.map((reservedItem) =>
          restoreStock(reservedItem.productId, reservedItem.quantity),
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
  const subtotal = roundMoney(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const shippingFee = 0;

  try {
    let order;
    try {
      order = await Order.create({
        user: request.user._id,
        items,
        shippingAddress: request.body.shippingAddress,
        subtotal,
        shippingFee,
        total: roundMoney(subtotal + shippingFee),
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
        submissionKey,
      });
    } catch (error) {
      if (error?.code === 11000) {
        order = await Order.findOne({ user: request.user._id, submissionKey });
        if (order) {
          await Promise.all(reserved.map((item) => restoreStock(item.productId, item.quantity)));
          response.status(200).json({ success: true, message: 'Existing order returned', data: order });
          return;
        }
      }
      throw error;
    }
    cart.items = [];
    await cart.save();
    await order.populate('items.product', 'name slug');
    response.status(201).json({ success: true, message: 'Order placed', data: order });
  } catch (error) {
    await Promise.all(
      reserved.map((item) => restoreStock(item.productId, item.quantity)),
    );
    throw error;
  }
});

const completeMockPayment = asyncHandler(async (request, response) => {
  const order = await Order.findOne({ _id: request.params.id, user: request.user._id });
  if (!order) throw new ApiError(404, 'Order not found');
  if (!['mock', 'sandbox'].includes(order.paymentMethod)) {
    throw new ApiError(400, 'This order does not use mock or sandbox payment');
  }
  if (request.body.status !== 'success') {
    order.paymentStatus = 'failed';
    await order.save();
    throw new ApiError(400, 'Mock payment was not successful');
  }

  if (order.paymentStatus !== 'paid') {
    order.paymentStatus = 'paid';
    order.paidAt = new Date();
    order.paymentReference = request.body.reference || `mock-${order._id}`;
    await order.save();
  }
  response.status(200).json({ success: true, message: 'Payment marked paid', data: order });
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

module.exports = { createOrder, completeMockPayment, getMyOrders, getMyOrder, getAllOrders, updateOrderStatus };
