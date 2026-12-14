import { Router } from "express";
import {
  registerUser,
  verifyEmail,
  checkVerificationStatus,
  loginUser,
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", registerUser);
router.post("/log-in", loginUser);
router.get("/verify-email/:token", verifyEmail);
router.get("/verification-status", checkVerificationStatus);

export default router;
