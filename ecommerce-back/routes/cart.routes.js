const express = require("express");
const router = express.Router();
const {
  addToCart,
  clearCart,
  getCart,
  mergeCart,
  previewCart,
  removeCartItem,
  updateCartItem,
} = require("../controllers/cart.controller");
const { authenticate } = require("../middlewares/auth.middleware");

router.post("/preview", previewCart);
router.get("/", authenticate, getCart);
router.post("/", authenticate, addToCart);
router.patch("/items/:itemId", authenticate, updateCartItem);
router.delete("/items/:itemId", authenticate, removeCartItem);
router.delete("/", authenticate, clearCart);
router.post("/merge", authenticate, mergeCart);

module.exports = router;
