const Job = require("../models/Job");

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const toList = (value) => {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (typeof value === "string") {
    return value.split("\n").map((item) => item.trim()).filter(Boolean);
  }
  return [];
};

const buildPayload = (body, { partial = false } = {}) => {
  const payload = {};
  const fields = [
    "title",
    "shift",
    "deadline",
    "location",
    "employmentType",
    "description",
    "salary",
    "order",
    "isActive",
  ];

  fields.forEach((field) => {
    if (body[field] !== undefined) payload[field] = body[field];
  });

  if (body.benefits !== undefined) {
    payload.benefits = toList(body.benefits);
  }
  if (body.responsibilities !== undefined) {
    payload.responsibilities = toList(body.responsibilities);
  }
  if (body.requirements !== undefined) {
    payload.requirements = toList(body.requirements);
  }
  if (!partial || body.title !== undefined) {
    payload.slug = slugify(body.slug || body.title || "");
  }

  return payload;
};

const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
    return res.status(200).json({ success: true, count: jobs.length, jobs });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch jobs", error: error.message });
  }
};

const getJobBySlug = async (req, res) => {
  try {
    const job = await Job.findOne({ slug: req.params.slug, isActive: true });
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    return res.status(200).json({ success: true, job });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch job", error: error.message });
  }
};

const getAdminJobs = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ order: 1, createdAt: 1 });
    return res.status(200).json({ success: true, count: jobs.length, jobs });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch jobs", error: error.message });
  }
};

const createJob = async (req, res) => {
  try {
    if (!req.body?.title) {
      return res.status(400).json({ success: false, message: "Please provide a job title" });
    }
    const payload = buildPayload(req.body);
    if (!payload.slug) {
      return res.status(400).json({ success: false, message: "Please provide a valid title" });
    }
    const existing = await Job.findOne({ slug: payload.slug });
    if (existing) {
      return res.status(409).json({ success: false, message: "A job with this title already exists" });
    }
    const job = await Job.create(payload);
    return res.status(201).json({ success: true, message: "Job created", job });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to create job", error: error.message });
  }
};

const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });

    const payload = buildPayload(req.body, { partial: true });
    if (payload.slug) {
      const clash = await Job.findOne({ slug: payload.slug, _id: { $ne: job._id } });
      if (clash) {
        return res.status(409).json({ success: false, message: "A job with this title already exists" });
      }
    }
    Object.assign(job, payload);
    await job.save();
    return res.status(200).json({ success: true, message: "Job updated", job });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update job", error: error.message });
  }
};

const deleteJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: "Job not found" });
    return res.status(200).json({ success: true, message: "Job deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete job", error: error.message });
  }
};

module.exports = {
  getJobs,
  getJobBySlug,
  getAdminJobs,
  createJob,
  updateJob,
  deleteJob,
};
