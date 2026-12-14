import { Router } from "express";
import {
  registerUser,
  verifyEmail,
  checkVerificationStatus,
  loginUser,
  resendVerificationEmail
} from "../controllers/auth.controller.js";
import { verifyAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/register", registerUser);
router.post("/log-in", loginUser);
router.post("/resend-verification", resendVerificationEmail);
router.get("/verify-email/:token", verifyEmail);
router.get("/verification-status", checkVerificationStatus);
router.get("/me", verifyAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
