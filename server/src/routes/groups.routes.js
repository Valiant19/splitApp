import { Router } from "express";
import { verifyAuth } from "../middleware/auth.middleware.js";
import { addGroup, getGroups } from "../controllers/groups.controller.js";

const router = Router();

router.post("/add-group", verifyAuth, addGroup);
router.get("/get-groups", verifyAuth, getGroups);

export default router;