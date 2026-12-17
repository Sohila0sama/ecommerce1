const express = require("express");
const router = express.Router();
const {
  blockUser,
  getAllUsers,
  getDeletedUsers,
  getUserById,
  restoreUser,
  softDeleteUser,
  unblockUser,
  updateUser,
} = require("../controllers/users.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const paginate = require("../middlewares/pagination.middleware");
const User = require("../models/user.model");

router.use(authenticate, authorize("admin"));

router.get("/", paginate(User), getAllUsers);
router.get("/deleted", getDeletedUsers);
router.get("/:id", getUserById);
router.patch("/:id", updateUser);
router.patch("/:id/block", blockUser);
router.patch("/:id/unblock", unblockUser);
router.delete("/:id", softDeleteUser);
router.patch("/:id/restore", restoreUser);

module.exports = router;
