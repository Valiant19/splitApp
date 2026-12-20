import { Router } from "express";
import { verifyAuth } from "../middleware/auth.middleware.js";
import { addTransaction, removeTransaction, addSettlement } from "../controllers/transaction.controller.js";

const router = Router();

router.post("/:groupId/add-transaction", verifyAuth, addTransaction); //group
router.delete("/remove-transaction", verifyAuth, removeTransaction)
router.post("/:groupId/add-settlement", verifyAuth, addSettlement); //group

export default router;