const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  name: { type: String, required: true },
  image: { type: String },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
});

const orderSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    guestInfo: {
      name: String,
      phone: String,
      address: String,
    },
    orderItems: [orderItemSchema],
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "preparing",
        "refunded",
        "shipped",
        "delivered",
        "rejected",
        "cancelled_by_admin",
        "cancelled_by_customer",
      ],
      default: "pending",
    },
    totalPrice: { type: Number, required: true },
    shippingAddress: { type: String, required: true },
    phone: { type: String, required: true },
    paymentMethod: { type: String, default: "cash_on_delivery" },
    orderedAt: { type: Date, default: Date.now },
    statusHistory: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        note: String,
      },
    ],
    addressId: { type: mongoose.Schema.Types.ObjectId, default: null },
    stockReturned: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Order", orderSchema);
