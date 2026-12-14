import { Router } from "express";
import {
  registerUser,
  verifyEmail,
  resendVerificationEmail,
  login,
  checkVerificationStatus,
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", registerUser);
router.get("/verify-email/:token", verifyEmail);
router.get("/verification-status", checkVerificationStatus);
router.post("/resend-verification", resendVerificationEmail);
router.post("/login", login);

export default router;
