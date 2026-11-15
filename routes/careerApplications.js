const express = require("express");
const multer = require("multer");
const mongoose = require("mongoose");
const { cloudinary } = require("../config/cloudinary");
const CareerApplication = require("../models/CareerApplication");
const { authMiddleware, requireAdminOrModerator } = require("../middleware/auth");

const router = express.Router();
const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const ALLOWED_RESUME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const applicationUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_RESUME_BYTES, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (ALLOWED_RESUME_TYPES.has(file.mimetype)) return callback(null, true);
    return callback(new Error("Upload your CV as a PDF or Word document."));
  },
});

const parseApplicationUpload = (req, res, next) => {
  applicationUpload.single("resume")(req, res, (error) => {
    if (!error) return next();
    const message = error.code === "LIMIT_FILE_SIZE"
      ? "CV file must be 5 MB or smaller."
      : error.message || "Could not process the CV file.";
    return res.status(400).json({ success: false, message });
  });
};

const uploadPrivateResume = (file) => new Promise((resolve, reject) => {
  const stream = cloudinary.uploader.upload_stream(
    {
      resource_type: "raw",
      type: "authenticated",
      access_mode: "authenticated",
      folder: "a2it/career-applications",
      use_filename: false,
      unique_filename: true,
    },
    (error, result) => {
      if (error) return reject(error);
      resolve(result);
    },
  );
  stream.end(file.buffer);
});

router.post("/", parseApplicationUpload, async (req, res) => {
  let uploadedResume;
  try {
    const { name, email, phone, position, location = "", portfolio = "", message } = req.body || {};
    if (!name || !email || !phone || !position || !message || !req.file) {
      return res.status(400).json({
        success: false,
        message: "Name, email, phone, position, introduction, and CV are required.",
      });
    }

    uploadedResume = await uploadPrivateResume(req.file);
    const application = await CareerApplication.create({
      name,
      email,
      phone,
      position,
      location,
      portfolio,
      message,
      resume: {
        publicId: uploadedResume.public_id,
        format: uploadedResume.format || req.file.originalname.split(".").pop().toLowerCase(),
        originalName: req.file.originalname,
        contentType: req.file.mimetype,
        bytes: req.file.size,
      },
    });

    return res.status(201).json({
      success: true,
      applicationId: application._id,
      message: "Your application has been received.",
    });
  } catch (error) {
    if (uploadedResume?.public_id) {
      await cloudinary.uploader.destroy(uploadedResume.public_id, {
        resource_type: "raw",
        type: "authenticated",
      }).catch((cleanupError) => console.error("Failed to clean up unreferenced CV:", cleanupError));
    }
    console.error("Failed to save career application:", error);
    return res.status(500).json({ success: false, message: "We couldn’t save your application. Please try again." });
  }
});

router.get("/", authMiddleware, requireAdminOrModerator, async (req, res) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100);
    const applications = await CareerApplication.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return res.json({
      success: true,
      applications: applications.map(({ resume, ...application }) => ({
        ...application,
        resume: { originalName: resume.originalName, contentType: resume.contentType, bytes: resume.bytes },
      })),
    });
  } catch (error) {
    console.error("Failed to list career applications:", error);
    return res.status(500).json({ success: false, message: "Could not load applications." });
  }
});

router.get("/:id/resume", authMiddleware, requireAdminOrModerator, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid application id." });
    }
    const application = await CareerApplication.findById(req.params.id).select("resume").lean();
    if (!application) return res.status(404).json({ success: false, message: "Application not found." });

    const downloadUrl = cloudinary.utils.private_download_url(
      application.resume.publicId,
      application.resume.format,
      {
        resource_type: "raw",
        type: "authenticated",
        attachment: application.resume.originalName,
        expires_at: Math.floor(Date.now() / 1000) + 5 * 60,
      },
    );
    return res.json({ success: true, url: downloadUrl });
  } catch (error) {
    console.error("Failed to generate private CV link:", error);
    return res.status(500).json({ success: false, message: "Could not retrieve this CV." });
  }
});

router.patch("/:id/status", authMiddleware, requireAdminOrModerator, async (req, res) => {
  const allowedStatuses = ["received", "reviewing", "shortlisted", "rejected", "hired"];
  if (!mongoose.isValidObjectId(req.params.id) || !allowedStatuses.includes(req.body?.status)) {
    return res.status(400).json({ success: false, message: "Invalid application id or status." });
  }

  try {
    const application = await CareerApplication.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true },
    ).select("_id status");
    if (!application) return res.status(404).json({ success: false, message: "Application not found." });
    return res.json({ success: true, application });
  } catch (error) {
    console.error("Failed to update application status:", error);
    return res.status(500).json({ success: false, message: "Could not update application status." });
  }
});

module.exports = router;
