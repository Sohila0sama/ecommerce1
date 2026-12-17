const mongoose = require("mongoose");

const testimonialSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    guestName: { type: String, default: null },
    message: { type: String, required: true, trim: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "ignored"],
      default: "pending",
    },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Testimonial", testimonialSchema);
