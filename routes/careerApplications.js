const express = require("express");
const multer = require("multer");
const mongoose = require("mongoose");
const { cloudinary } = require("../config/cloudinary");
const CareerApplication = require("../models/CareerApplication");
const {
  authMiddleware,
  adminMiddleware,
  requireAdminOrModerator,
} = require("../middleware/auth");
const SendEmailUtility = require("../hrm/utility/SendEmailUtility");

const router = express.Router();
const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const ALLOWED_RESUME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const escapeHtml = (value) =>
  String(value || "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);

const safeFileName = (name) =>
  String(name || "cv")
    .replace(/^.*[\\/]/, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(0, 120) || "cv";

const detectResumeType = (buffer) => {
  if (!buffer || buffer.length < 8) return null;

  if (buffer.subarray(0, 5).toString("latin1") === "%PDF-") return "pdf";

  const ole = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
  if (ole.every((byte, index) => buffer[index] === byte)) return "doc";

  const zip = [0x50, 0x4b, 0x03, 0x04];
  if (
    zip.every((byte, index) => buffer[index] === byte) &&
    buffer.includes(Buffer.from("word/document.xml"))
  ) {
    return "docx";
  }

  return null;
};

const looksLikeExecutableOrScript = (buffer) => {
  const head = buffer.subarray(0, 1024).toString("latin1").toLowerCase();
  return (
    head.startsWith("mz") ||
    head.startsWith("#!") ||
    head.includes("<script") ||
    head.includes("<html") ||
    head.includes("<?php")
  );
};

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
    const {
      name,
      email,
      phone,
      position,
      jobId = "",
      jobSlug = "",
      location = "",
      portfolio = "",
      message,
    } = req.body || {};
    if (!name || !email || !phone || !position || !message || !req.file) {
      return res.status(400).json({
        success: false,
        message: "Name, email, phone, position, introduction, and CV are required.",
      });
    }

    if (
      !detectResumeType(req.file.buffer) ||
      looksLikeExecutableOrScript(req.file.buffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Upload a valid PDF or Word document.",
      });
    }

    const originalName = safeFileName(req.file.originalname);
    uploadedResume = await uploadPrivateResume(req.file);
    const application = await CareerApplication.create({
      name,
      email,
      phone,
      position,
      jobId,
      jobSlug,
      location,
      portfolio,
      message,
      resume: {
        publicId: uploadedResume.public_id,
        format:
          uploadedResume.format ||
          detectResumeType(req.file.buffer) ||
          originalName.split(".").pop().toLowerCase(),
        originalName,
        contentType: req.file.mimetype,
        bytes: req.file.size,
      },
    });

    const notifyEmail = process.env.OWNER_EMAIL || process.env.ADMIN_EMAIL;
    if (notifyEmail) {
      const text = [
        `New application for: ${position}`,
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Location: ${location || "—"}`,
        `Portfolio: ${portfolio || "—"}`,
        "",
        message,
      ].join("\n");

      const subjectPosition = String(position).replace(/[\r\n]+/g, " ").slice(0, 120);

      SendEmailUtility(
        notifyEmail,
        `New career application — ${subjectPosition}`,
        text,
        `<h2>New application — ${escapeHtml(position)}</h2><p><strong>Name:</strong> ${escapeHtml(name)}</p><p><strong>Email:</strong> ${escapeHtml(email)}</p><p><strong>Phone:</strong> ${escapeHtml(phone)}</p><p><strong>Message:</strong><br/>${escapeHtml(message).replace(/\n/g, "<br/>")}</p>`,
      ).catch((emailError) =>
        console.error("Failed to send application notification:", emailError),
      );
    }

    const safePosition = String(position).replace(/[\r\n]+/g, " ").slice(0, 120);
    SendEmailUtility(
      email,
      `Thank you for your interest — ${safePosition}`,
      `Hi ${name},\n\nThank you for your interest in the ${position} role at A2IT Ltd. We have received your application and CV, and our team will be reviewing it shortly. We will let you know the next steps soon.\n\nThank you again for considering A2IT.\n\nA2IT Ltd`,
      `<p>Hi ${escapeHtml(name)},</p><p>Thank you for your interest in the <strong>${escapeHtml(position)}</strong> role at A2IT Ltd. We have received your application and CV, and our team will be reviewing it shortly. We will let you know the next steps soon.</p><p>Thank you again for considering A2IT.</p><p>A2IT Ltd</p>`,
    ).catch((emailError) =>
      console.error("Failed to send applicant acknowledgement:", emailError),
    );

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

    const signedUrl = cloudinary.utils.private_download_url(
      application.resume.publicId,
      application.resume.format,
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: Math.floor(Date.now() / 1000) + 5 * 60,
      },
    );

    const cloudResponse = await fetch(signedUrl);
    if (!cloudResponse.ok) {
      throw new Error(`Cloudinary returned ${cloudResponse.status}`);
    }
    const bytes = Buffer.from(await cloudResponse.arrayBuffer());

    const contentType =
      application.resume.contentType ||
      (application.resume.format === "pdf"
        ? "application/pdf"
        : "application/octet-stream");
    const filename = safeFileName(application.resume.originalName);

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", `inline; filename="${filename}"`);
    res.setHeader("Content-Length", bytes.length);
    res.setHeader("Cache-Control", "private, no-store");
    return res.send(bytes);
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

const destroyResume = (publicId) =>
  publicId
    ? cloudinary.uploader
        .destroy(publicId, { resource_type: "raw", type: "authenticated" })
        .catch((error) =>
          console.error("Failed to delete CV from Cloudinary:", error),
        )
    : Promise.resolve();

router.delete("/all", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const applications = await CareerApplication.find({}).select("resume").lean();
    await Promise.all(
      applications.map((item) => destroyResume(item.resume?.publicId)),
    );
    const result = await CareerApplication.deleteMany({});
    return res.json({
      success: true,
      message: "All applications deleted.",
      deleted: result.deletedCount,
    });
  } catch (error) {
    console.error("Failed to delete all applications:", error);
    return res.status(500).json({
      success: false,
      message: "Could not delete all applications.",
    });
  }
});

router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid application id." });
    }
    const application = await CareerApplication.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }

    await destroyResume(application.resume?.publicId);
    await CareerApplication.findByIdAndDelete(req.params.id);

    return res.json({ success: true, message: "Application deleted." });
  } catch (error) {
    console.error("Failed to delete application:", error);
    return res.status(500).json({
      success: false,
      message: "Could not delete the application.",
    });
  }
});

module.exports = router;
