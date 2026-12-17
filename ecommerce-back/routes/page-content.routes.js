const express = require("express");
const router = express.Router();
const {
  getAllPages,
  getPageContent,
  updatePageContent,
} = require("../controllers/page-content.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");

router.get("/", authenticate, authorize("admin"), getAllPages);
router.get("/:page", getPageContent);
router.patch("/:page", authenticate, authorize("admin"), updatePageContent);

module.exports = router;
