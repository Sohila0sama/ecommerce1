const express = require("express");
const router = express.Router();
const {
  createSubcategory,
  getAllSubcategories,
  getDeletedSubcategories,
  getSubcategoryById,
  restoreSubcategory,
  softDeleteSubcategory,
  updateSubcategory,
} = require("../controllers/subcategories.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { upload } = require("../middlewares/upload.middleware");

router.get("/", getAllSubcategories);
router.get(
  "/deleted",
  authenticate,
  authorize("admin"),
  getDeletedSubcategories,
);
router.get("/:id", getSubcategoryById);

router.post(
  "/",
  authenticate,
  authorize("admin"),
  upload.single("image"),
  createSubcategory,
);
router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  upload.single("image"),
  updateSubcategory,
);
router.delete("/:id", authenticate, authorize("admin"), softDeleteSubcategory);
router.patch(
  "/:id/restore",
  authenticate,
  authorize("admin"),
  restoreSubcategory,
);

module.exports = router;
