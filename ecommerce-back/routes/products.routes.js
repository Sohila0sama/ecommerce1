const express = require("express");
const router = express.Router();
const {
  createProduct,
  getAllProducts,
  getBestSellers,
  getDeletedProducts,
  getNewArrivals,
  getOutOfStock,
  getProductById,
  getProductBySlug,
  restoreProduct,
  softDeleteProduct,
  updateProduct,
} = require("../controllers/products.controller");
const { authenticate, optionalAuth } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { upload } = require("../middlewares/upload.middleware");

router.get("/", optionalAuth, getAllProducts);
router.get("/new-arrivals", getNewArrivals);
router.get("/best-sellers", getBestSellers);
router.get("/out-of-stock", authenticate, authorize("admin"), getOutOfStock);
router.get("/deleted", authenticate, authorize("admin"), getDeletedProducts);
router.get("/slug/:slug", getProductBySlug);
router.get("/:id", getProductById);

router.post(
  "/",
  authenticate,
  authorize("admin"),
  upload.single("image"),
  createProduct,
);
router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  upload.single("image"),
  updateProduct,
);
router.delete("/:id", authenticate, authorize("admin"), softDeleteProduct);
router.patch("/:id/restore", authenticate, authorize("admin"), restoreProduct);

module.exports = router;
