import { Router } from "express";
import { verifyAuth } from "../middleware/auth.middleware.js";
import { addGroup, getGroups, getTransactions } from "../controllers/groups.controller.js";

const router = Router();

router.post("/add-group", verifyAuth, addGroup);
router.get("/get-groups", verifyAuth, getGroups);
router.get("/:groupId/get-transactions", verifyAuth, getTransactions);

export default router;