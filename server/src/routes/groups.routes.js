import { Router } from "express";
import { verifyAuth } from "../middleware/auth.middleware.js";
import { addGroup, addMembers, getGroups, getTransactions, removeMembers } from "../controllers/groups.controller.js";

const router = Router();

router.post("/add-group", verifyAuth, addGroup);
router.get("/get-groups", verifyAuth, getGroups);
router.get("/:groupId/get-transactions", verifyAuth, getTransactions);
//add member
router.post("/:groupId/add-member", verifyAuth, addMembers);
router.post("/:groupId/remove-member", verifyAuth, removeMembers);

export default router;