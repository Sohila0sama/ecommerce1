const User = require("../models/user.model");
const AppError = require("../utilities/app-error.utility");
const catchAsync = require("../utilities/catch-async.utility");

exports.getAllUsers = catchAsync(async (req, res) => {
  res.json({ status: "success", ...res.paginateResult });
});

exports.getUserById = catchAsync(async (req, res, next) => {
  const user = await User.findOne({ _id: req.params.id, isDeleted: false });
  if (!user) return next(new AppError("User not found", 404));
  res.json({ status: "success", data: { user } });
});

exports.updateUser = catchAsync(async (req, res, next) => {
  const { name, phone, gender, address, email, role } = req.body;
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { name, phone, gender, address, email, role },
    { new: true, runValidators: true },
  );
  if (!user) return next(new AppError("User not found", 404));
  res.json({ status: "success", data: { user } });
});

exports.blockUser = catchAsync(async (req, res, next) => {
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isBlocked: true },
    { new: true },
  );
  if (!user) return next(new AppError("User not found", 404));
  res.json({ status: "success", message: "User blocked", data: { user } });
});

exports.unblockUser = catchAsync(async (req, res, next) => {
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isBlocked: false },
    { new: true },
  );
  if (!user) return next(new AppError("User not found", 404));
  res.json({ status: "success", message: "User unblocked", data: { user } });
});

exports.softDeleteUser = catchAsync(async (req, res, next) => {
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true },
  );
  if (!user) return next(new AppError("User not found", 404));
  res.json({ status: "success", message: "User deleted" });
});

exports.restoreUser = catchAsync(async (req, res, next) => {
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, isDeleted: true },
    { isDeleted: false, deletedAt: null },
    { new: true },
  );
  if (!user) return next(new AppError("User not found or not deleted", 404));
  res.json({ status: "success", message: "User restored", data: { user } });
});


exports.getDeletedUsers = catchAsync(async (req, res) => {
  const users = await User.find({ isDeleted: true });
  res.json({ status: "success", data: { users } });
});
