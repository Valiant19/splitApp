import { Router } from "express";
import { addFriend, getFriends, editName } from "../controllers/users.controller.js";
import { verifyAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/add-friend", verifyAuth, addFriend);
router.post("/edit-name", verifyAuth, editName);
router.get("/:id/friends", verifyAuth, getFriends);

export default router;