const express = require("express");
const router = express.Router();
const {
  createOrder,
  getAllOrders,
  getDashboardStats,
  getMyOrders,
  getOrderById,
  getOrdersByDateRange,
  restoreOrder,
  softDeleteOrder,
  updateOrderStatus,
} = require("../controllers/orders.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");

router.post("/", authenticate, createOrder);
router.get("/my-orders", authenticate, getMyOrders);
router.get("/stats", authenticate, authorize("admin"), getDashboardStats);
router.get("/reports", authenticate, authorize("admin"), getOrdersByDateRange);
router.get("/", authenticate, authorize("admin"), getAllOrders);
router.get("/:id", authenticate, getOrderById);
router.patch("/:id/status", authenticate, updateOrderStatus);
router.delete("/:id", authenticate, authorize("admin"), softDeleteOrder);
router.patch("/:id/restore", authenticate, authorize("admin"), restoreOrder);

module.exports = router;
