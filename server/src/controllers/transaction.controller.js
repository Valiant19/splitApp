import mongoose from "mongoose";
import { Group } from "../models/group.model.js";
import { Transaction } from "../models/transaction.model.js";

const addTransaction = async (req, res) => {
  try {
    const { description, totalAmount, splitType, splits } = req.body;
    const paidBy = req.user._id.toString();
    const groupId = req.params.groupId || null;

    // 1. Basic validation
    if (!totalAmount || !splitType || !splits) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (!Number.isInteger(totalAmount) || totalAmount < 1) {
      return res
        .status(400)
        .json({ message: "totalAmount must be a whole number in paise" });
    }

    if (!Array.isArray(splits) || splits.length === 0) {
      return res.status(400).json({ message: "splits cannot be empty" });
    }

    // 2. Build the final splits list (amounts in paise)
    let finalSplits = [];

    if (splitType === "EQUAL") {
      const count = splits.length;
      const baseShare = Math.floor(totalAmount / count);
      const remainder = totalAmount - baseShare * count;

      // The first few people pay 1 paisa extra so the total matches exactly
      finalSplits = splits.map((item, index) => ({
        user: item.user,
        amountOwed: index < remainder ? baseShare + 1 : baseShare,
      }));
    } else if (splitType === "PERCENTAGE") {
      // splits looks like: [{ user: "id1", value: 50 }, ...]
      let percentSum = 0;
      for (const item of splits) {
        percentSum += item.value;
      }

      if (percentSum !== 100) {
        return res
          .status(400)
          .json({ message: "Percentages must add up to 100" });
      }

      let amountSum = 0;
      finalSplits = splits.map((item) => {
        const amount = Math.floor((totalAmount * item.value) / 100);
        amountSum += amount;
        return { user: item.user, amountOwed: amount };
      });

      // Rounding can leave a few paise missing, so give them to the first person
      finalSplits[0].amountOwed += totalAmount - amountSum;
    } else {
      return res.status(400).json({ message: "Invalid splitType" });
    }

    // 3. Save to the database
    const transaction = await Transaction.create({
      description,
      totalAmount,
      paidBy,
      groupId,
      splitType,
      splits: finalSplits,
    });

    if (groupId) {
      await Group.findByIdAndUpdate(groupId, {
        $addToSet: { transactions: transaction._id },
      });
    }

    res.status(201).json({
      message: "Expense added successfully",
      transaction,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const removeTransaction = async (req, res) => {
  try {
    const { transactionId } = req.body || {};

    if (!transactionId || !mongoose.Types.ObjectId.isValid(transactionId)) {
      return res
        .status(400)
        .json({ message: "Valid transaction ID is required." });
    }

    // 1. find the transaction (don't delete yet)
    const transaction = await Transaction.findById(transactionId);

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found." });
    }

    // 2. find the group (the transaction stores its groupId)
    const group = await Group.findById(transaction.groupId);

    if (!group) {
      return res.status(404).json({ message: "Group not found." });
    }

    // 3. collect everyone involved: the payer and everyone in the splits
    const involvedIds = [String(transaction.paidBy)];

    transaction.splits.forEach((split) => {
      involvedIds.push(String(split.user));
    });

    // 4. check that every one of them is still in the group
    const groupMemberIds = group.members.map((id) => String(id));

    const everyoneInGroup = involvedIds.every((id) =>
      groupMemberIds.includes(id),
    );

    if (!everyoneInGroup) {
      return res.status(400).json({
        message:
          "This transaction can't be deleted because some members are no longer in the group.",
      });
    }

    // 5. all good, now delete
    await Transaction.findByIdAndDelete(transactionId);

    await Group.updateOne(
      { _id: group._id },
      { $pull: { transactions: transactionId } },
    );

    return res.status(200).json({
      message: "Transaction deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Turns a valid ObjectId (or ObjectId-like value) into a string, otherwise null
const toIdString = (value) =>
  mongoose.isValidObjectId(value)
    ? new mongoose.Types.ObjectId(value).toString()
    : null;

const addSettlement = async (req, res) => {
  try {
    const { totalAmount, paidBy, paidTo } = req.body;
    const { groupId } = req.params;
    const currentUserId = req.user._id.toString();
    const payerId = toIdString(paidBy);
    const receiverId = toIdString(paidTo);

    // 1. Validate input
    if (!mongoose.isValidObjectId(groupId) || !payerId || !receiverId) {
      return res
        .status(400)
        .json({ message: "Valid group, payer, and receiver are required" });
    }

    if (!Number.isInteger(totalAmount) || totalAmount < 1) {
      return res
        .status(400)
        .json({ message: "totalAmount must be a whole number in paise" });
    }

    if (payerId === receiverId) {
      return res
        .status(400)
        .json({ message: "Payer and receiver cannot be the same user" });
    }

    // 2. Check the group and the people involved
    const group = await Group.findOne({ _id: groupId, members: currentUserId });
    if (!group) {
      return res
        .status(404)
        .json({ message: "Group not found or you are not a member" });
    }

    const isMember = (userId) =>
      group.members.some((memberId) => memberId.toString() === userId);

    if (!isMember(payerId) || !isMember(receiverId)) {
      return res
        .status(400)
        .json({ message: "Payer and receiver must be group members" });
    }

    if (currentUserId !== payerId && currentUserId !== receiverId) {
      return res
        .status(403)
        .json({ message: "Only a settlement participant can mark it settled" });
    }

    // 3. Save the settlement (100% owed by the receiver)
    const transaction = await Transaction.create({
      description: "code:settlement",
      totalAmount,
      paidBy: payerId,
      groupId,
      splitType: "EQUAL",
      splits: [{ user: receiverId, amountOwed: totalAmount }],
    });

    await Group.findByIdAndUpdate(groupId, {
      $addToSet: { transactions: transaction._id },
    });

    return res.status(201).json({
      message: "Settlement added successfully",
      transaction,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export { addTransaction, removeTransaction, addSettlement };
