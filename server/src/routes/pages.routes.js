import { Router } from "express";
import { home } from "../controllers/pages/home.controller.js";
import { verifyAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/home",verifyAuth, home);

export default router;
