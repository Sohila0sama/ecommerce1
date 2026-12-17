const Order = require("../models/order.model");
const Cart = require("../models/cart.model");
const Product = require("../models/product.model");
const AppError = require("../utilities/app-error.utility");
const catchAsync = require("../utilities/catch-async.utility");

const ADMIN_STATUS_LIST = [
  "pending",
  "preparing",
  "shipped",
  "delivered",
  "rejected",
  "cancelled_by_admin",
  "cancelled_by_customer",
  "refunded",
];
const RETURNS_STOCK = ["rejected", "cancelled_by_admin", "cancelled_by_customer", "refunded"];

// atomic: succeeds only if enough stock is left, so the first buyer gets the last piece
const takeStock = (id, qty) =>
  Product.findOneAndUpdate(
    { _id: id, isDeleted: false, isAvailable: { $ne: false }, stock: { $gte: qty } },
    { $inc: { stock: -qty, totalSold: qty } },
  );
const giveBack = (items) =>
  Promise.all(
    items.map((i) =>
      Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity, totalSold: -i.quantity } }),
    ),
  );
const takeAll = async (items) => {
  const taken = [];
  for (const item of items) {
    if (!(await takeStock(item.product, item.quantity))) {
      await giveBack(taken);
      throw new AppError(`Insufficient stock for ${item.name}`, 400);
    }
    taken.push(item);
  }
};

exports.createOrder = catchAsync(async (req, res, next) => {
  const { phone, addressId } = req.body;
  const saved = addressId ? req.user.addresses.id(addressId) : null;
  const shippingAddress = saved ? saved.text : req.body.shippingAddress;
  if (!shippingAddress || !phone) return next(new AppError("Address and phone are required", 400));

  const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
  if (!cart || cart.items.length === 0) return next(new AppError("Cart is empty", 400));
  if (cart.items.some((i) => !i.product)) return next(new AppError("Product no longer available", 400));

  const orderItems = cart.items.map((i) => ({
    product: i.product._id,
    name: i.product.name,
    image: i.product.image,
    price: i.product.price, // price at the time of sale
    quantity: i.quantity,
  }));

  await takeAll(orderItems);

  let order;
  try {
    order = await Order.create({
      customer: req.user._id,
      orderItems,
      totalPrice: orderItems.reduce((s, i) => s + i.price * i.quantity, 0),
      shippingAddress,
      addressId: saved?._id || null,
      phone,
      statusHistory: [{ status: "pending" }],
    });
  } catch (err) {
    await giveBack(orderItems);
    throw err;
  }

  await Cart.updateOne({ _id: cart._id }, { items: [], totalPrice: 0 });
  res.status(201).json({ status: "success", data: { order } });
});

exports.getAllOrders = catchAsync(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    status,
    startDate,
    endDate,
    includeDeleted,
    sort = "createdAt",
    order = "desc",
  } = req.query;

  const filter = {};
  if (!includeDeleted) filter.isDeleted = false;
  if (status) filter.status = status;
  if (startDate || endDate) {
    filter.orderedAt = {};
    if (startDate) filter.orderedAt.$gte = new Date(startDate);
    if (endDate) filter.orderedAt.$lte = new Date(endDate);
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate("customer", "name phone")
      .sort({ [sort]: order === "asc" ? 1 : -1 })
      .skip(skip)
      .limit(Number(limit)),
    Order.countDocuments(filter),
  ]);

  res.json({
    status: "success",
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / Number(limit)),
    totalResults: total,
    data: { orders },
  });
});

exports.getOrderById = catchAsync(async (req, res, next) => {
  const order = await Order.findOne({ _id: req.params.id, isDeleted: false })
    .populate("customer", "name phone address")
    .populate("orderItems.product", "name slug image");
  if (!order) return next(new AppError("Order not found", 404));

  // Customers can only view their own orders
  if (
    req.user.role !== "admin" &&
    order.customer?._id.toString() !== req.user._id.toString()
  ) {
    return next(new AppError("Access denied", 403));
  }

  res.json({ status: "success", data: { order } });
});

exports.getMyOrders = catchAsync(async (req, res) => {
  const orders = await Order.find({
    customer: req.user._id,
    isDeleted: false,
  }).sort({ createdAt: -1 });
  res.json({ status: "success", data: { orders } });
});

exports.updateOrderStatus = catchAsync(async (req, res, next) => {
  const { status, note } = req.body;
  const order = await Order.findOne({ _id: req.params.id, isDeleted: false });
  if (!order) return next(new AppError("Order not found", 404));

  if (req.user.role !== "admin") {
    if (order.customer?.toString() !== req.user._id.toString())
      return next(new AppError("Access denied", 403));
    if (order.status !== "pending")
      return next(new AppError("You can only update pending orders", 400));
    if (status !== "cancelled_by_customer")
      return next(new AppError("Invalid status update", 400));
  }

  if (!ADMIN_STATUS_LIST.includes(status))
    return next(new AppError("Invalid status", 400));

  // cancelled / rejected / refunded orders return their pieces to stock
  const shouldReturn = RETURNS_STOCK.includes(status);
  if (shouldReturn && !order.stockReturned) await giveBack(order.orderItems);
  if (!shouldReturn && order.stockReturned) await takeAll(order.orderItems);
  order.stockReturned = shouldReturn;

  order.statusHistory.push({ status, changedBy: req.user._id, note });
  order.status = status;
  await order.save();

  res.json({ status: "success", data: { order } });
});

exports.softDeleteOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true },
  );
  if (!order) return next(new AppError("Order not found", 404));
  res.json({ status: "success", message: "Order deleted" });
});

exports.restoreOrder = catchAsync(async (req, res, next) => {
  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, isDeleted: true },
    { isDeleted: false, deletedAt: null },
    { new: true },
  );
  if (!order) return next(new AppError("Order not found or not deleted", 404));
  res.json({ status: "success", data: { order } });
});

exports.getOrdersByDateRange = catchAsync(async (req, res, next) => {
  const { startDate, endDate, status } = req.query;
  if (!startDate || !endDate)
    return next(new AppError("Start and end dates are required", 400));

  const filter = {
    isDeleted: false,
    orderedAt: { $gte: new Date(startDate), $lte: new Date(endDate) },
  };
  if (status) filter.status = status;

  const orders = await Order.find(filter)
    .populate("customer", "name phone")
    .sort({ orderedAt: -1 });

  const totalRevenue = orders
    .filter(
      (o) =>
        !["rejected", "cancelled_by_admin", "cancelled_by_customer", "refunded"].includes(
          o.status,
        ),
    )
    .reduce((sum, o) => sum + o.totalPrice, 0);

  res.json({
    status: "success",
    data: { orders, totalRevenue, count: orders.length },
  });
});

exports.getDashboardStats = catchAsync(async (req, res) => {
  const [
    totalOrders,
    pendingOrders,
    deliveredOrders,
    totalRevenue,
    outOfStock,
    totalUsers,
    unreadMessages,
    pendingTestimonials,
  ] = await Promise.all([
    Order.countDocuments({ isDeleted: false }),
    Order.countDocuments({ status: "pending", isDeleted: false }),
    Order.countDocuments({ status: "delivered", isDeleted: false }),
    Order.aggregate([
      {
        $match: {
          isDeleted: false,
          status: { $in: ["delivered", "shipped", "preparing", "confirmed"] },
        },
      },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]),
    require("../models/product.model").countDocuments({
      stock: 0,
      isDeleted: false,
    }),
    require("../models/user.model").countDocuments({
      isDeleted: false,
      role: "customer",
    }),
    require("../models/message.model").countDocuments({ isRead: false, isDeleted: false }),
    require("../models/testimonial.model").countDocuments({ status: "pending", isDeleted: false }),
  ]);

  res.json({
    status: "success",
    data: {
      totalOrders,
      pendingOrders,
      deliveredOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
      outOfStock,
      totalUsers,
      unreadMessages,
      pendingTestimonials,
    },
  });
});
