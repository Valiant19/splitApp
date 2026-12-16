import { Router } from "express";
import { addFriend, getFriends } from "../controllers/users.controller.js";
import { verifyAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/add-friend", verifyAuth, addFriend);
router.get("/:id/friends", verifyAuth, getFriends);

export default router;