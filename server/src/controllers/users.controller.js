import mongoose from "mongoose";
import { User } from "../models/user.model.js";
// POST /api/users/add-friend

const addFriend = async (req, res) => {
  try {
    const {email } = req.body;
    const currentUserId = req.user._id.toString();

    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    // find the friend by email
    const friend = await User.findOne({ email: email.trim().toLowerCase() });
    if (!friend) {
      return res.status(404).json({ message: "No user found with this email." });
    }

    const friendId = friend._id.toString();

    // prevent adding yourself
    if (currentUserId === friendId) {
      return res.status(400).json({ message: "You cannot add yourself as a friend." });
    }

    // add to both users' friends arrays ($addToSet prevents duplicates)
    await Promise.all([
      User.findByIdAndUpdate(currentUserId, { $addToSet: { friends: friendId } }),
      User.findByIdAndUpdate(friendId, { $addToSet: { friends: currentUserId } }),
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

const editName = async (req, res) => {
  try {
    const {editedName} = req.body;
    const currentUserId = req.user._id.toString();

    if (!editedName || editedName.trim() === "") {
      return res.status(400).json({ message: "Name cannot be empty" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      currentUserId,
      { username: editedName.trim() },
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.status(200).json({ message: "edited successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { addFriend, getFriends, editName };
