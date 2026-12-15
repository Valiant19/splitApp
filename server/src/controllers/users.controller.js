import mongoose from "mongoose";
import { User } from "../models/user.model.js";
// POST /api/users/add-friend

const addFriend = async (req, res) => {
  try {
    const { currentUserId, friendId } = req.body;

    // 1. Prevent adding yourself
    if (currentUserId === friendId) {
      return res
        .status(400)
        .json({ message: "You cannot add yourself as a friend." });
    }

    // 2. Verify target user exists
    const friendExists = await User.findById(friendId);
    if (!friendExists) {
      return res.status(404).json({ message: "User not found." });
    }

    // 3. Add to both users' friends arrays ($addToSet prevents duplicates)
    await Promise.all([
      User.findByIdAndUpdate(currentUserId, {
        $addToSet: { friends: friendId },
      }),
      User.findByIdAndUpdate(friendId, {
        $addToSet: { friends: currentUserId },
      }),
    ]);

    res.status(200).json({ message: "Friend added successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const getFriends = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Validate that the ID is a valid MongoDB ObjectId (prevents CastError 500s)
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user ID format." });
    }

    // 2. Find user and populate only safe public fields from the User collection
    const user = await User.findById(id).select("friends").populate({
      path: "friends",
      select: "_id username email",
    });

    // 3. Handle non-existent user
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // 4. Return the populated array of friend objects
    return res.status(200).json({
      count: user.friends.length,
      friends: user.friends,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
const currentUser = async (req, res) => {
  try {
    const token = req.cookies?.uid;
    if (!token) {
      return res
        .status(401)
        .json({ message: "Not authenticated. No uid cookie found." });
    }
    const user = await User.findById(token);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    return res.status(200).json({ user });
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
};
export { addFriend, getFriends, currentUser };
