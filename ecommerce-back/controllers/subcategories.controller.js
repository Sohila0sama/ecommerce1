const Subcategory = require("../models/subcategory.model");
const Category = require("../models/category.model");
const cache = require("../utilities/cache.utility");
const AppError = require("../utilities/app-error.utility");
const catchAsync = require("../utilities/catch-async.utility");

exports.getAllSubcategories = catchAsync(async (req, res) => {
  const filter = { isDeleted: false };
  if (req.query.category) filter.category = req.query.category;
  const subcategories = await Subcategory.find(filter).populate(
    "category",
    "name slug",
  );
  res.json({ status: "success", data: { subcategories } });
});

exports.getSubcategoryById = catchAsync(async (req, res, next) => {
  const sub = await Subcategory.findOne({
    _id: req.params.id,
    isDeleted: false,
  }).populate("category", "name slug");
  if (!sub) return next(new AppError("Subcategory not found", 404));
  res.json({ status: "success", data: { subcategory: sub } });
});

exports.createSubcategory = catchAsync(async (req, res, next) => {
  const { name, category } = req.body;
  const cat = await Category.findOne({ _id: category, isDeleted: false });
  if (!cat) return next(new AppError("Category not found", 404));
  const image = req.file ? req.file.filename : null;
  const sub = await Subcategory.create({ name, category, image });
  cache.del("categories_all");
  res.status(201).json({ status: "success", data: { subcategory: sub } });
});

exports.updateSubcategory = catchAsync(async (req, res, next) => {
  const { name, category } = req.body;
  const update = { name, category };
  if (req.file) update.image = req.file.filename;
  const sub = await Subcategory.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    update,
    { new: true, runValidators: true },
  );
  if (!sub) return next(new AppError("Subcategory not found", 404));
  cache.del("categories_all");
  res.json({ status: "success", data: { subcategory: sub } });
});

exports.softDeleteSubcategory = catchAsync(async (req, res, next) => {
  const sub = await Subcategory.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true },
  );
  if (!sub) return next(new AppError("Subcategory not found", 404));
  cache.del("categories_all");
  res.json({ status: "success", message: "Subcategory deleted" });
});

exports.restoreSubcategory = catchAsync(async (req, res, next) => {
  const sub = await Subcategory.findOneAndUpdate(
    { _id: req.params.id, isDeleted: true },
    { isDeleted: false, deletedAt: null },
    { new: true },
  );
  if (!sub)
    return next(new AppError("Subcategory not found or not deleted", 404));
  cache.del("categories_all");
  res.json({ status: "success", data: { subcategory: sub } });
});


exports.getDeletedSubcategories = catchAsync(async (req, res) => {
  const subs = await Subcategory.find({ isDeleted: true }).populate(
    "category",
    "name",
  );
  res.json({ status: "success", data: { subcategories: subs } });
});
