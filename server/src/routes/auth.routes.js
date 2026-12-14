import { Router } from "express";
import {
  registerUser,
  verifyEmail,
  checkVerificationStatus,
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", registerUser);
router.get("/verify-email/:token", verifyEmail);
router.get("/verification-status", checkVerificationStatus);

export default router;
