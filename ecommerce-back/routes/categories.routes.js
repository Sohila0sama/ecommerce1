const express = require("express");
const router = express.Router();
const {
  createCategory,
  getAllCategories,
  getCategoryById,
  getDeletedCategories,
  restoreCategory,
  softDeleteCategory,
  updateCategory,
} = require("../controllers/categories.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { upload } = require("../middlewares/upload.middleware");

router.get("/", getAllCategories);
router.get("/deleted", authenticate, authorize("admin"), getDeletedCategories);
router.get("/:id", getCategoryById);

router.post(
  "/",
  authenticate,
  authorize("admin"),
  upload.single("image"),
  createCategory,
);
router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  upload.single("image"),
  updateCategory,
);
router.delete("/:id", authenticate, authorize("admin"), softDeleteCategory);
router.patch("/:id/restore", authenticate, authorize("admin"), restoreCategory);

module.exports = router;
