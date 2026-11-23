const mongoose = require("mongoose");

const trackRecordSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: [true, "Please provide a record key"],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    label: {
      type: String,
      required: [true, "Please provide a record label"],
      trim: true,
    },
    labelOverrides: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    value: {
      type: Number,
      default: 0,
    },
    suffix: {
      type: String,
      default: "",
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    countUp: {
      type: Boolean,
      default: true,
    },
    duration: {
      type: Number,
      default: 2.2,
    },
    placements: {
      type: [String],
      default: ["home", "about", "portfolio", "services"],
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("TrackRecord", trackRecordSchema);
