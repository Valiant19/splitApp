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

//get Transactions
//what to send - description, paid by, createdAt, amount, split
const getTransactions = async (req, res) => {
  try {
    const groupId = req.params.groupId;
    const currentUser = req.user._id;

    const group = await Group.findOne({
      _id: groupId,
      members: currentUser,
    }).populate({
      path: "transactions",
      options: { sort: { createdAt: -1 } },
      populate: [
        { path: "paidBy", select: "username" },
        { path: "splits.user", select: "username" },
      ],
    });

    if (!group) {
      return res
        .status(404)
        .json({ message: "Group not found or you are not a member" });
    }

    res.status(200).json({ transactions: group.transactions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//get settlements


const removeMembers = async (req, res) => {
  try {//also check if this member is settled
    const { groupId } = req.params;
    const { userId } = req.body;

    const group = await Group.findById(
      groupId,
    );
    if(userId === group.createdBy.toString()){
      return res.status(403).json({ message: "creator cant be deleted" });
    }

    const updatedGroup = await Group.findByIdAndUpdate(
      groupId,
      { $pull: { members: userId } },
      { new: true },
    );

    if (!updatedGroup) {
      return res.status(404).json({ message: "Group not found" });
    }

    return res.status(200).json({
      message: "Member removed successfully",
      group: updatedGroup,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const addMembers = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { userId } = req.body;

    const group = await Group.findById(
      groupId,
    );
    const isMember = group.members.some((memberId) => memberId.equals(userId));
    if(isMember){
      return res.status(403).json({ message: "already in group" });
    }

    const updatedGroup = await Group.findByIdAndUpdate(
      groupId,
      { $push: { members: userId } },
      { new: true },
    );

    if (!updatedGroup) {
      return res.status(404).json({ message: "Group not found" });
    }

    return res.status(200).json({
      message: "Member added successfully",
      group: updatedGroup,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getSettlements = async (req, res) => {
  try {
    const {groupId} = req.params;
    const {userId} = req.user?._id.toString();

    if(!groupId){
      return res.status(404).json({message: "couldn't find group"});
    }


    if (!settlementsList) {
      return res.status(404).json({ message: "settlements couldn't be calculated" });
    }

    return res.status(200).json({
      message: "Member added successfully",
      setllementlist: settlementsList,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

export { addGroup, getGroups, getTransactions, removeMembers, addMembers };
