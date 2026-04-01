const mongoose = require("mongoose");

/*
  Financial Record schema.
  Assumption: Each record belongs to the user who created it.
  Admins can see all records; analysts can see all records; viewers can only see dashboard summaries.
*/

const recordSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than 0"],
    },
    type: {
      type: String,
      required: [true, "Type is required"],
      enum: {
        values: ["income", "expense"],
        message: "Type must be income or expense",
      },
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      lowercase: true,
      // e.g. salary, rent, food, travel, utilities, entertainment, etc.
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false, // soft delete support
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster filtering queries
recordSchema.index({ type: 1, category: 1, date: -1, isDeleted: 1 });

module.exports = mongoose.model("Record", recordSchema);
