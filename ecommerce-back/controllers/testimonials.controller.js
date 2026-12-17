const Testimonial = require("../models/testimonial.model");
const AppError = require("../utilities/app-error.utility");
const catchAsync = require("../utilities/catch-async.utility");

exports.getAllTestimonials = catchAsync(async (req, res) => {
  const { status, includeDeleted } = req.query;
  const filter = {};
  if (!includeDeleted) filter.isDeleted = false;
  if (status) filter.status = status;

  const testimonials = await Testimonial.find(filter)
    .populate("user", "name")
    .sort({ createdAt: -1 });
  res.json({ status: "success", data: { testimonials } });
});

exports.getApprovedTestimonials = catchAsync(async (req, res) => {
  const testimonials = await Testimonial.find({
    status: "approved",
    isDeleted: false,
  })
    .populate("user", "name")
    .sort({ createdAt: -1 });
  res.json({ status: "success", data: { testimonials } });
});

exports.getTestimonialById = catchAsync(async (req, res, next) => {
  const t = await Testimonial.findOne({
    _id: req.params.id,
    isDeleted: false,
  }).populate("user", "name");
  if (!t) return next(new AppError("Testimonial not found", 404));
  res.json({ status: "success", data: { testimonial: t } });
});

exports.createTestimonial = catchAsync(async (req, res) => {
  const { message, rating, guestName } = req.body;
  const t = await Testimonial.create({
    user: req.user?._id || null,
    guestName: !req.user ? guestName : undefined,
    message,
    rating,
  });
  res.status(201).json({ status: "success", data: { testimonial: t } });
});

exports.updateTestimonialStatus = catchAsync(async (req, res, next) => {
  const { status } = req.body;
  if (!["pending", "approved", "ignored"].includes(status))
    return next(new AppError("Invalid status", 400));

  const t = await Testimonial.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { status },
    { new: true },
  );
  if (!t) return next(new AppError("Testimonial not found", 404));
  res.json({ status: "success", data: { testimonial: t } });
});

exports.softDeleteTestimonial = catchAsync(async (req, res, next) => {
  const t = await Testimonial.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true },
  );
  if (!t) return next(new AppError("Testimonial not found", 404));
  res.json({ status: "success", message: "Testimonial deleted" });
});

exports.restoreTestimonial = catchAsync(async (req, res, next) => {
  const t = await Testimonial.findOneAndUpdate(
    { _id: req.params.id, isDeleted: true },
    { isDeleted: false, deletedAt: null },
    { new: true },
  );
  if (!t)
    return next(new AppError("Testimonial not found or not deleted", 404));
  res.json({ status: "success", data: { testimonial: t } });
});


exports.getDeletedTestimonials = catchAsync(async (req, res) => {
  const testimonials = await Testimonial.find({ isDeleted: true }).populate(
    "user",
    "name",
  );
  res.json({ status: "success", data: { testimonials } });
});
