const Category = require("../models/category.model");
const AppError = require("../utilities/app-error.utility");
const catchAsync = require("../utilities/catch-async.utility");
const cache = require("../utilities/cache.utility");

exports.getAllCategories = catchAsync(async (req, res) => {
  const cacheKey = "categories_all";
  const cached = cache.get(cacheKey);
  if (cached)
    return res.json({ status: "success", data: { categories: cached } });

  const categories = await Category.find({ isDeleted: false }).populate(
    "subcategories",
  );
  cache.set(cacheKey, categories);
  res.json({ status: "success", data: { categories } });
});

exports.getCategoryById = catchAsync(async (req, res, next) => {
  const category = await Category.findOne({
    _id: req.params.id,
    isDeleted: false,
  }).populate("subcategories");
  if (!category) return next(new AppError("Category not found", 404));
  res.json({ status: "success", data: { category } });
});

exports.createCategory = catchAsync(async (req, res, next) => {
  const { name } = req.body;
  const image = req.file ? req.file.filename : null;
  const category = await Category.create({ name, image });
  cache.del("categories_all");
  res.status(201).json({ status: "success", data: { category } });
});

exports.updateCategory = catchAsync(async (req, res, next) => {
  const { name } = req.body;
  const update = { name };
  if (req.file) update.image = req.file.filename;

  const category = await Category.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    update,
    { new: true, runValidators: true },
  );
  if (!category) return next(new AppError("Category not found", 404));
  cache.del("categories_all");
  res.json({ status: "success", data: { category } });
});

exports.softDeleteCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true },
  );
  if (!category) return next(new AppError("Category not found", 404));
  cache.del("categories_all");
  res.json({ status: "success", message: "Category deleted" });
});

exports.restoreCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findOneAndUpdate(
    { _id: req.params.id, isDeleted: true },
    { isDeleted: false, deletedAt: null },
    { new: true },
  );
  if (!category)
    return next(new AppError("Category not found or not deleted", 404));
  cache.del("categories_all");
  res.json({ status: "success", data: { category } });
});


exports.getDeletedCategories = catchAsync(async (req, res) => {
  const categories = await Category.find({ isDeleted: true });
  res.json({ status: "success", data: { categories } });
});
