const mongoose = require("mongoose");

const galleryOrderSchema = new mongoose.Schema(
  {
    publicId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    order: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model(
  "GalleryOrder",
  galleryOrderSchema,
  "gallery_orders",
);
