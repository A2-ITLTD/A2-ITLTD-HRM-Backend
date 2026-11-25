const mongoose = require("mongoose");

const ResumeSchema = new mongoose.Schema(
  {
    publicId: { type: String, required: true },
    format: { type: String, required: true },
    originalName: { type: String, required: true },
    contentType: { type: String, required: true },
    bytes: { type: Number, required: true },
  },
  { _id: false },
);

const CareerApplicationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, required: true, trim: true, maxlength: 50 },
    position: { type: String, required: true, trim: true, maxlength: 160 },
    jobId: { type: String, default: "", trim: true },
    jobSlug: { type: String, default: "", trim: true },
    location: { type: String, trim: true, maxlength: 160, default: "" },
    portfolio: { type: String, trim: true, maxlength: 500, default: "" },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    resume: { type: ResumeSchema, required: true },
    status: {
      type: String,
      enum: ["received", "reviewing", "shortlisted", "rejected", "hired"],
      default: "received",
      index: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.models.CareerApplication || mongoose.model("CareerApplication", CareerApplicationSchema);
