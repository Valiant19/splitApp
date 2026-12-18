import { Router } from "express";
import { verifyAuth } from "../middleware/auth.middleware.js";
import { addTransaction, removeTransaction } from "../controllers/transaction.controller.js";

const router = Router();

router.post("/:groupId/add-transaction", verifyAuth, addTransaction); //group
router.delete("/remove-transaction", verifyAuth, removeTransaction)

export default router;