const Product = require("../models/product.model");
const Category = require("../models/category.model");
const Subcategory = require("../models/subcategory.model");
const PageContent = require("../models/page-content.model");
const mongoose = require("mongoose");
const AppError = require("../utilities/app-error.utility");
const catchAsync = require("../utilities/catch-async.utility");

// season chosen by the admin; "auto" follows the month
const seasonFilter = async () => {
  const settings = await PageContent.findOne({ page: "settings" });
  let season = settings?.content?.activeSeason || "auto";
  if (season === "all") return {};
  if (season === "auto") {
    const month = new Date().getMonth() + 1;
    season = month >= 4 && month <= 9 ? "summer" : "winter";
  }
  return { season: { $in: [season, "all", null] } };
};
const visible = async () => ({ isDeleted: false, isAvailable: { $ne: false }, ...(await seasonFilter()) });

// accept an id or a slug
const toIds = async (Model, value) =>
  mongoose.isValidObjectId(value) ? value : { $in: (await Model.find({ slug: value })).map((d) => d._id) };

exports.getAllProducts = catchAsync(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    sort = "createdAt",
    order = "desc",
    search,
    category,
    subcategory,
    minPrice,
    maxPrice,
    inStock,
    isNewArrival,
    isFeatured,
    manage,
  } = req.query;

  const filter =
    manage === "true" && req.user?.role === "admin" ? { isDeleted: false } : await visible();
  if (category) filter.category = await toIds(Category, category);
  if (subcategory) filter.subcategory = await toIds(Subcategory, subcategory);
  if (inStock === "true") filter.stock = { $gt: 0 };
  if (isNewArrival === "true") filter.isNewArrival = true;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (search) filter.$text = { $search: search };

  const skip = (Number(page) - 1) * Number(limit);
  const sortObj = { [sort]: order === "asc" ? 1 : -1 };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .populate("subcategory", "name slug")
      .sort(sortObj)
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(filter),
  ]);

  res.json({
    status: "success",
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / Number(limit)),
    totalResults: total,
    data: { products },
  });
});

exports.getProductById = catchAsync(async (req, res, next) => {
  const product = await Product.findOne({
    _id: req.params.id,
    isDeleted: false,
  })
    .populate("category", "name slug")
    .populate("subcategory", "name slug");
  if (!product) return next(new AppError("Product not found", 404));
  res.json({ status: "success", data: { product } });
});

exports.getProductBySlug = catchAsync(async (req, res, next) => {
  const product = await Product.findOne({
    slug: req.params.slug,
    isDeleted: false,
  })
    .populate("category", "name slug")
    .populate("subcategory", "name slug");
  if (!product) return next(new AppError("Product not found", 404));
  res.json({ status: "success", data: { product } });
});

exports.createProduct = catchAsync(async (req, res) => {
  const {
    name,
    description,
    price,
    stock,
    category,
    subcategory,
    isNewArrival,
    isBestSeller,
    isAvailable,
    season,
  } = req.body;
  const image = req.file ? req.file.filename : null;
  const product = await Product.create({
    name,
    description,
    price,
    stock,
    category,
    subcategory,
    isNewArrival,
    isBestSeller,
    isAvailable,
    season,
    image,
  });
  res.status(201).json({ status: "success", data: { product } });
});

exports.updateProduct = catchAsync(async (req, res, next) => {
  const update = { ...req.body };
  if (req.file) update.image = req.file.filename;

  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    update,
    { new: true, runValidators: true },
  );
  if (!product) return next(new AppError("Product not found", 404));
  res.json({ status: "success", data: { product } });
});

exports.softDeleteProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true },
  );
  if (!product) return next(new AppError("Product not found", 404));
  res.json({ status: "success", message: "Product deleted" });
});

exports.restoreProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, isDeleted: true },
    { isDeleted: false, deletedAt: null },
    { new: true },
  );
  if (!product)
    return next(new AppError("Product not found or not deleted", 404));
  res.json({ status: "success", data: { product } });
});


exports.getDeletedProducts = catchAsync(async (req, res) => {
  const products = await Product.find({ isDeleted: true })
    .populate("category", "name")
    .populate("subcategory", "name");
  res.json({ status: "success", data: { products } });
});

exports.getNewArrivals = catchAsync(async (req, res) => {
  const products = await Product.find({
    ...(await visible()),
    isNewArrival: true,
  })
    .populate("category", "name slug")
    .sort({ createdAt: -1 })
    .limit(8);
  res.json({ status: "success", data: { products } });
});

exports.getBestSellers = catchAsync(async (req, res) => {
  const products = await Product.find({ ...(await visible()), isBestSeller: true })
    .populate("category", "name slug")
    .sort({ totalSold: -1 })
    .limit(8);
  res.json({ status: "success", data: { products } });
});

exports.getOutOfStock = catchAsync(async (req, res) => {
  const products = await Product.find({ isDeleted: false, stock: 0 })
    .populate("category", "name slug")
    .populate("subcategory", "name slug");
  res.json({ status: "success", data: { products } });
});
