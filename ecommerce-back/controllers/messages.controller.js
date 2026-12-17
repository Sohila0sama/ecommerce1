const Message = require("../models/message.model");
const AppError = require("../utilities/app-error.utility");
const catchAsync = require("../utilities/catch-async.utility");

exports.createMessage = catchAsync(async (req, res) => {
  const { name, email, message } = req.body;
  await Message.create({ name, email, message });
  res.status(201).json({ status: "success" });
});

exports.getMessages = catchAsync(async (req, res) => {
  const messages = await Message.find({ isDeleted: false }).sort({ isRead: 1, createdAt: -1 });
  res.json({ status: "success", data: { messages } });
});

exports.updateMessage = catchAsync(async (req, res, next) => {
  const { status, isRead } = req.body;
  const message = await Message.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { status, isRead },
    { new: true, runValidators: true },
  );
  if (!message) return next(new AppError("Message not found", 404));
  res.json({ status: "success", data: { message } });
});

exports.softDeleteMessage = catchAsync(async (req, res, next) => {
  const message = await Message.findByIdAndUpdate(req.params.id, { isDeleted: true, deletedAt: new Date() });
  if (!message) return next(new AppError("Message not found", 404));
  res.json({ status: "success" });
});
