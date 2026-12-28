const express = require("express");
const router = express.Router();

const {
  signUpController,
  verifyOtpController,
  resendOtpController,
  signinController,
  logoutController,
  forgotPasswordController,
  resetPasswordController,
  getMeController,
} = require("../controllers/auth.controller");

const isAuthenticated = require("../middlewares/isAuthenticated");
const isAdmin = require("../middlewares/admin.middleware");

router.post("/signup", signUpController);
router.post("/verify-otp", verifyOtpController);
router.post("/resend-otp", resendOtpController);
router.post("/signin", signinController);
router.post("/logout", logoutController);
router.post("/forgot-password", forgotPasswordController);
router.post("/reset-password", resetPasswordController);

router.get("/me", isAuthenticated, getMeController);
router.get("/admin", isAuthenticated, isAdmin, (req, res) => {
  res.json({ success: true, message: "Welcome Admin" });
});

module.exports = router;


