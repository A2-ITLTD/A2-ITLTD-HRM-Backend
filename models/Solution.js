const mongoose = require("mongoose");

const solutionSchema = new mongoose.Schema(
  {
    groupId: {
      type: String,
      required: [true, "Please provide a solution group"],
      trim: true,
    },
    title: {
      type: String,
      required: [true, "Please provide a solution title"],
      trim: true,
    },
    key: {
      type: String,
      default: "",
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    icon: {
      type: String,
      default: "Sparkles",
      trim: true,
    },
    path: {
      type: String,
      default: "",
      trim: true,
    },
    ctaLabel: {
      type: String,
      default: "",
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Solution", solutionSchema);
