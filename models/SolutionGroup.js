const mongoose = require("mongoose");

const solutionGroupSchema = new mongoose.Schema(
  {
    groupId: {
      type: String,
      required: [true, "Please provide a group ID"],
      trim: true,
      lowercase: true,
      unique: true,
    },
    navTitle: {
      type: String,
      default: "",
      trim: true,
    },
    title: {
      type: String,
      default: "",
      trim: true,
    },
    eyebrow: {
      type: String,
      default: "Solutions",
      trim: true,
    },
    headline: {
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

module.exports = mongoose.model("SolutionGroup", solutionGroupSchema);
