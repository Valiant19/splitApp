import { Router } from "express";
import {
  registerUser,
  verifyEmail,
  checkVerificationStatus,
  getCurrentUser,
  loginUser,
  resendVerificationEmail,
  logout
} from "../controllers/auth.controller.js";
import { verifyAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/register", registerUser);
router.post("/log-in", loginUser);
router.post("/resend-verification", resendVerificationEmail);
router.get("/verify-email/:token", verifyEmail);
router.get("/verification-status", checkVerificationStatus);
router.get("/me", verifyAuth, getCurrentUser);
router.post("/logout", verifyAuth, logout);

export default router;
