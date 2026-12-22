import { Router } from "express";
import { verifyAuth } from "../middleware/auth.middleware.js";
import { addGroup, addMembers, getGroups, getTransactions, getGroupMembers, removeMembers, getSettlements, deleteGroup } from "../controllers/groups.controller.js";

const router = Router();

router.post("/add-group", verifyAuth, addGroup);
router.get("/get-groups", verifyAuth, getGroups);
router.get("/:groupId/get-transactions", verifyAuth, getTransactions);
router.get("/:groupId/get-members", verifyAuth, getGroupMembers);
router.post("/:groupId/remove-member", verifyAuth, removeMembers);
router.post("/:groupId/add-member", verifyAuth, addMembers);
router.get("/:groupId/get-settlements", verifyAuth, getSettlements);
router.delete("/:groupId", verifyAuth, deleteGroup);

export default router;