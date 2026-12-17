const express = require("express");
const router = express.Router();
const {
  changePassword,
  getMe,
  login,
  register,
  updateMe,
} = require("../controllers/auth.controller");
const { authenticate } = require("../middlewares/auth.middleware");

router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, getMe);
router.patch("/me", authenticate, updateMe);
router.patch("/change-password", authenticate, changePassword);

module.exports = router;
