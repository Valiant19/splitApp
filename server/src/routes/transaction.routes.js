import { Router } from "express";
import { verifyAuth } from "../middleware/auth.middleware.js";
import { addTransaction } from "../controllers/transaction.controller.js";

const router = Router();

router.post("/add-transaction", verifyAuth, addTransaction); //individual
router.post("/:groupId/add-transaction", verifyAuth, addTransaction); //group

export default router;