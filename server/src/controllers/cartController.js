const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getCart = asyncHandler(async (request, response) => {
  let cart = await Cart.findOne({ user: request.user._id }).populate(
    'items.product',
    'name slug price images stock isActive',
  );

  if (!cart) cart = await Cart.create({ user: request.user._id, items: [] });

  response.status(200).json({ success: true, message: 'Cart retrieved', data: cart });
});

const addCartItem = asyncHandler(async (request, response) => {
  const { productId, quantity = 1 } = request.body;
  const product = await Product.findOne({ _id: productId, isActive: true });

  if (!product) throw new ApiError(404, 'Product not found');
  if (!Number.isInteger(quantity) || quantity < 1) throw new ApiError(400, 'Quantity must be a positive integer');

  let cart = await Cart.findOne({ user: request.user._id });
  if (!cart) cart = new Cart({ user: request.user._id, items: [] });

  const existingItem = cart.items.find((item) => item.product.toString() === productId);
  const nextQuantity = existingItem ? existingItem.quantity + quantity : quantity;
  if (nextQuantity > product.stock) throw new ApiError(400, `Only ${product.stock} items are available`);

  if (existingItem) existingItem.quantity = nextQuantity;
  else cart.items.push({ product: productId, quantity });

  await cart.save();
  await cart.populate('items.product', 'name slug price images stock isActive');
  response.status(200).json({ success: true, message: 'Cart updated', data: cart });
});

const updateCartItem = asyncHandler(async (request, response) => {
  const quantity = Number(request.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new ApiError(400, 'Quantity must be a positive integer');
  }

  const cart = await Cart.findOne({ user: request.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found');

  const item = cart.items.find((cartItem) => cartItem.product.toString() === request.params.productId);
  if (!item) throw new ApiError(404, 'Cart item not found');

  const product = await Product.findById(item.product);
  if (!product || !product.isActive) throw new ApiError(404, 'Product not found');
  if (quantity > product.stock) throw new ApiError(400, `Only ${product.stock} items are available`);

  item.quantity = quantity;
  await cart.save();
  await cart.populate('items.product', 'name slug price images stock isActive');
  response.status(200).json({ success: true, message: 'Cart item updated', data: cart });
});

const removeCartItem = asyncHandler(async (request, response) => {
  const cart = await Cart.findOne({ user: request.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found');

  const initialCount = cart.items.length;
  cart.items = cart.items.filter((item) => item.product.toString() !== request.params.productId);
  if (cart.items.length === initialCount) throw new ApiError(404, 'Cart item not found');

  await cart.save();
  await cart.populate('items.product', 'name slug price images stock isActive');
  response.status(200).json({ success: true, message: 'Cart item removed', data: cart });
});

const clearCart = asyncHandler(async (request, response) => {
  const cart = await Cart.findOne({ user: request.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found');
  cart.items = [];
  await cart.save();
  response.status(200).json({ success: true, message: 'Cart cleared', data: cart });
});

module.exports = { getCart, addCartItem, updateCartItem, removeCartItem, clearCart };
