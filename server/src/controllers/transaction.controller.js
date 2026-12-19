import mongoose from "mongoose";
import { Group } from "../models/group.model.js";
import { Transaction } from "../models/transaction.model.js";

function calSplit(){

}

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

    const deletedTransaction =
      await Transaction.findByIdAndDelete(transactionId);

    if (!deletedTransaction) {
      return res.status(404).json({ message: "Transaction not found." });
    }

    // remove the id from the group's transactions array
    await Group.updateOne(
      { transactions: transactionId },
      { $pull: { transactions: transactionId } },
    );

    return res.status(200).json({
      message: "Transaction deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export { addTransaction, removeTransaction };
