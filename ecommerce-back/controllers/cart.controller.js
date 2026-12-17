const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const AppError = require("../utilities/app-error.utility");
const catchAsync = require("../utilities/catch-async.utility");

const FIELDS = "name image price stock slug isDeleted isAvailable";

const isSellable = (p) => p && !p.isDeleted && p.isAvailable !== false;

// compare the saved (old) price with the current one; the customer always pays the current price
const present = (items) => {
  const list = items
    .filter((i) => i.product)
    .map((i) => {
      const obj = i.toObject ? i.toObject() : { ...i };
      obj.isPriceChanged = obj.price !== obj.product.price;
      obj.isUnavailable = !isSellable(obj.product);
      return obj;
    });
  const totalPrice = list.reduce((s, i) => s + i.product.price * i.quantity, 0);
  return { items: list, totalPrice };
};

const send = async (res, cart) => {
  await cart.populate("items.product", FIELDS);
  cart.items.forEach((i) => {
    if (i.product) i.isPriceChanged = i.price !== i.product.price;
  });
  cart.totalPrice = cart.items.reduce((s, i) => s + (i.product ? i.product.price * i.quantity : 0), 0);
  await cart.save();
  res.json({ status: "success", data: { cart: present(cart.items) } });
};

const findOrNew = async (userId) =>
  (await Cart.findOne({ user: userId })) || new Cart({ user: userId, items: [] });

exports.getCart = catchAsync(async (req, res) => {
  await send(res, await findOrNew(req.user._id));
});

exports.addToCart = catchAsync(async (req, res, next) => {
  const { productId } = req.body;
  const quantity = Number(req.body.quantity || 1);
  if (!Number.isInteger(quantity) || quantity < 1) return next(new AppError("Invalid quantity", 400));

  const product = await Product.findById(productId);
  if (!isSellable(product)) return next(new AppError("Product not available", 404));

  const cart = await findOrNew(req.user._id);
  const existing = cart.items.find((i) => i.product.toString() === productId);
  const wanted = (existing?.quantity || 0) + quantity;
  if (product.stock < wanted)
    return next(new AppError(product.stock ? `Only ${product.stock} items available` : "Out of stock", 400));

  if (existing) existing.quantity = wanted;
  else cart.items.push({ product: productId, quantity, price: product.price });

  await send(res, cart);
});

exports.updateCartItem = catchAsync(async (req, res, next) => {
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) return next(new AppError("Invalid quantity", 400));

  const cart = await findOrNew(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) return next(new AppError("Item not found in cart", 404));

  const product = await Product.findById(item.product);
  if (!product || product.stock < quantity)
    return next(new AppError(`Only ${product?.stock || 0} items available`, 400));

  item.quantity = quantity;
  await send(res, cart);
});

exports.removeCartItem = catchAsync(async (req, res) => {
  const cart = await findOrNew(req.user._id);
  cart.items = cart.items.filter((i) => i._id.toString() !== req.params.itemId);
  await send(res, cart);
});

exports.clearCart = catchAsync(async (req, res) => {
  await Cart.updateOne({ user: req.user._id }, { items: [], totalPrice: 0 });
  res.json({ status: "success", message: "Cart cleared" });
});

// public: fill a guest (localStorage) cart with current product data
exports.previewCart = catchAsync(async (req, res) => {
  const raw = Array.isArray(req.body.items) ? req.body.items.slice(0, 100) : [];
  const products = await Product.find({ _id: { $in: raw.map((i) => String(i.productId)) } }).select(FIELDS);
  const items = raw.map((i) => ({
    _id: i.productId,
    product: products.find((p) => p._id.toString() === i.productId)?.toObject(),
    quantity: Number(i.quantity) || 1,
    price: Number(i.price) || 0,
  }));
  res.json({ status: "success", data: { cart: present(items) } });
});

// on login: move the localStorage cart into the user's cart
exports.mergeCart = catchAsync(async (req, res) => {
  const raw = Array.isArray(req.body.items) ? req.body.items.slice(0, 100) : [];
  const cart = await findOrNew(req.user._id);

  for (const guest of raw) {
    const product = await Product.findById(String(guest.productId));
    if (!isSellable(product) || product.stock < 1) continue;
    const existing = cart.items.find((i) => i.product.toString() === product._id.toString());
    const qty = Math.min(product.stock, (existing?.quantity || 0) + (Number(guest.quantity) || 1));
    if (existing) existing.quantity = qty;
    else cart.items.push({ product: product._id, quantity: qty, price: Number(guest.price) || product.price });
  }

  await send(res, cart);
});
