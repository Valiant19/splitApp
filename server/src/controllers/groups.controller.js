import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { Group } from "../models/group.model.js";

const addGroup = async (req, res) => {
  try {
    const { name, description, members } = req.body;
    const createdBy = req.user._id.toString();

    if (!name || !createdBy || members.length === 0) {
      return res.status(400).json({ message: "group data not enough" });
    }

    const allMembers = [...members];
    if (!allMembers.includes(createdBy)) {
      allMembers.push(createdBy);
    }

    //create entry
    const group = await Group.create({
      name,
      description,
      createdBy,
      members: allMembers,
    });

    res.status(200).json({ message: "Group added successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getGroups = async (req, res) => {
  try {
    const currentUser = req.user._id;
    const groups = await Group.find({ members: currentUser })
      .populate("members", "username")
      .sort({ createdAt: -1 });
    return res.status(200).json({ groups });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { addGroup, getGroups };
