import mongoose, { Schema } from "mongoose";

// Sub-schema for each individual's share inside the expense
const splitDetailSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amountOwed: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false } // Prevents Mongoose from generating unnecessary _id for every split item
);

const transactionSchema = new Schema(
  {
    description: {
      type: String,
      required: true,
      trim: true,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 1, // Store in paise/cents (e.g., 50000 for ₹500)
    },
    paidBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    groupId: {
      type: Schema.Types.ObjectId,
      ref: "Group",
      default: null, // Allows 1-on-1 expenses outside of a group
    },
    splitType: {
      type: String,
      enum: ["EQUAL", "PERCENTAGE"],
      default: "EQUAL",
      required: true,
    },
    splits: {
      type: [splitDetailSchema],
      required: true,
      validate: {
        validator: (arr) => arr.length > 0,
        message: "An expense must have at least one split entry.",
      },
    },
  },
  {
    timestamps: true,
  }
);

export const Transaction = mongoose.model("Transaction", transactionSchema);