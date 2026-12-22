import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { Group } from "../models/group.model.js";
import { Transaction } from "../models/transaction.model.js";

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
    const userId = currentUser.toString();

    const groups = await Group.find({ members: currentUser })
      .populate("transactions", "paidBy totalAmount splits")
      .sort({ createdAt: -1 });

    const groupsWithStatus = groups.map((group) => {
      let balance = 0; // in paise

      group.transactions.forEach((transaction) => {
        // money you paid
        if (transaction.paidBy.toString() === userId) {
          balance += transaction.totalAmount;
        }

        // money you owe
        transaction.splits.forEach((split) => {
          if (split.user.toString() === userId) {
            balance -= split.amountOwed;
          }
        });
      });

      // send isSettled, but not the full transactions list
      const { transactions, ...groupData } = group.toObject();
      return { ...groupData, isSettled: balance === 0 };
    });

    return res.status(200).json({ groups: groupsWithStatus });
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

const getGroupMembers = async (req, res) => {
  try {
    const group = await Group.findOne({
      _id: req.params.groupId,
      members: req.user._id,
    }).populate("members", "username email");

    if (!group) {
      return res
        .status(404)
        .json({ message: "Group not found or you are not a member" });
    }

    return res.status(200).json({ members: group.members });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

//get settlements

const removeMembers = async (req, res) => {
  try {
    //also check if this member is settled
    const { groupId } = req.params;
    const { userId } = req.body;

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid member ID" });
    }
    if (userId === group.createdBy.toString()) {
      return res.status(403).json({ message: "creator cant be deleted" });
    }

    const memberExists = group.members.some((memberId) =>
      memberId.equals(userId),
    );
    if (!memberExists) {
      return res.status(404).json({ message: "Member not found in group" });
    }

    group.members.pull(userId);
    await group.save();

    return res.status(200).json({
      message: "Member removed successfully",
      group,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const addMembers = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { userId } = req.body;

    const group = await Group.findById(groupId);
    const isMember = group.members.some((memberId) => memberId.equals(userId));
    if (isMember) {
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
    const { groupId } = req.params;
    const userId = req.user?._id.toString();
    if (!groupId || !userId) {
      return res.status(404).json({ message: "not enough information" });
    }

    const group = await Group.findById(groupId).populate("transactions");
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    const members = group.members.map((id) => id.toString());
    const transactions = group.transactions;

    //logic start
    const balanceMap = new Map(members.map((id) => [id, 0]));

    for (const txn of transactions) {
      if (!txn) continue;

      const userPaid = txn.paidBy.toString();
      if (balanceMap.has(userPaid)) {
        balanceMap.set(userPaid, balanceMap.get(userPaid) - txn.totalAmount);
      }

      for (const split of txn.splits) {
        const user = split.user.toString();
        const amount = split.amountOwed;
        if (balanceMap.has(user)) {
          balanceMap.set(user, balanceMap.get(user) + amount);
        }
      }
    }

    let netBalanceChecker = 0;
    for (const value of balanceMap.values()) {
      netBalanceChecker += value;
    }
    if (Math.abs(netBalanceChecker) > 1) {
      return res.status(400).json({ message: "redo transactions" });
    }

    const creditors = [];
    const debitors = [];

    for (const [key, value] of balanceMap) {
      if (value > 1) {
        //debitors
        debitors.push({ user: key, amount: Math.abs(value) });
      } else if (value < -1) {
        //creditors
        creditors.push({ user: key, amount: Math.abs(value) });
      }
    }
    creditors.sort((a, b) => a.amount - b.amount);
    debitors.sort((a, b) => a.amount - b.amount);

    const settlementsList = [];
    while (creditors.length > 0 && debitors.length > 0) {
      const topCreditor = creditors[creditors.length - 1];
      const topDebitor = debitors[debitors.length - 1];

      if (Math.abs(topCreditor.amount - topDebitor.amount) < 1) {
        settlementsList.push({
          from: topDebitor.user,
          to: topCreditor.user,
          amount: topCreditor.amount,
        });
        creditors.pop();
        debitors.pop();
      } else if (topCreditor.amount > topDebitor.amount) {
        settlementsList.push({
          from: topDebitor.user,
          to: topCreditor.user,
          amount: topDebitor.amount,
        });
        topCreditor.amount -=topDebitor.amount;
        debitors.pop();
      }else{
        settlementsList.push({
          from: topDebitor.user,
          to: topCreditor.user,
          amount: topCreditor.amount,
        });
        topDebitor.amount -=topCreditor.amount;
        creditors.pop();
      }
    }

    return res.status(200).json({
      message: "Settlements calculated successfully",
      settlementsList,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { settlementsList } = req.body || {};

    if (settlementsList && settlementsList.length > 0) {
      return res.status(400).json({ message: "settlements need to be done" });
    }

    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({ message: "group doesn't exist" });
    }

    if (group.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "only the creator can delete this group" });
    }

    await Transaction.deleteMany({ _id: { $in: group.transactions } });
    await Group.findByIdAndDelete(groupId);

    return res.status(200).json({ message: "group deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export {
  addGroup,
  getGroups,
  getTransactions,
  getGroupMembers,
  removeMembers,
  addMembers,
  getSettlements,
  deleteGroup
};
