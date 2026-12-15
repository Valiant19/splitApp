import { Router } from "express";
import { addFriend, currentUser, getFriends } from "../controllers/users.controller.js";
import { verifyAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/current-user", currentUser);
router.post("/add-friend", verifyAuth, addFriend);
router.get("/:id/friends", verifyAuth, getFriends);

export default router;