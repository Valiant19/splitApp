import { Router } from "express";
import {
  addFriend,
  removeFriend,
  getFriends,
  editName,
} from "../controllers/users.controller.js";
import { verifyAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/add-friend", verifyAuth, addFriend);
router.post("/remove-friend", verifyAuth, removeFriend);
router.post("/edit-name", verifyAuth, editName);
router.get("/:id/friends", verifyAuth, getFriends);

export default router;