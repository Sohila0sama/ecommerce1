const express = require("express");
const router = express.Router();
const {
  createTestimonial,
  getAllTestimonials,
  getApprovedTestimonials,
  getDeletedTestimonials,
  getTestimonialById,
  restoreTestimonial,
  softDeleteTestimonial,
  updateTestimonialStatus,
} = require("../controllers/testimonials.controller");
const { authenticate, optionalAuth } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");

router.get("/approved", getApprovedTestimonials);
router.get(
  "/deleted",
  authenticate,
  authorize("admin"),
  getDeletedTestimonials,
);
router.get("/", authenticate, authorize("admin"), getAllTestimonials);
router.get("/:id", authenticate, authorize("admin"), getTestimonialById);
router.post("/", optionalAuth, createTestimonial);
router.patch(
  "/:id/status",
  authenticate,
  authorize("admin"),
  updateTestimonialStatus,
);
router.delete("/:id", authenticate, authorize("admin"), softDeleteTestimonial);
router.patch(
  "/:id/restore",
  authenticate,
  authorize("admin"),
  restoreTestimonial,
);

module.exports = router;
