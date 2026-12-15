import { Router } from "express";
import { addFriend, getFriends } from "../controllers/friends.controller.js";
import { verifyAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/add-friend", addFriend);
router.get("/:id/friends", getFriends);

export default router;