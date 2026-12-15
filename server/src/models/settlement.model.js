import mongoose, { Schema } from "mongoose";

const settlementSchema = new Schema(
  {
    fromUser: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true, // The person paying back money
    },
    toUser: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true, // The person receiving money
    },
    amount: {
      type: Number,
      required: true,
      min: 1, // Store in paise/cents to match Expense.totalAmount
    },
    groupId: {
      type: Schema.Types.ObjectId,
      ref: "Group",
      default: null, // Null if settling a 1-on-1 friend balance outside a group
    },
    note: {
      type: String,
      trim: true,
      default: "",
    },
    settledAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export const Settlement = mongoose.model("Settlement", settlementSchema);