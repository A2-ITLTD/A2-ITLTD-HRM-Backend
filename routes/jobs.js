const express = require("express");
const {
  authMiddleware,
  adminMiddleware,
  requireAdminOrModerator,
} = require("../middleware/auth");
const {
  getJobs,
  getJobBySlug,
  getAdminJobs,
  createJob,
  updateJob,
  deleteJob,
} = require("../controllers/jobsController");

const router = express.Router();

router.get("/", getJobs);
router.get("/admin/all", authMiddleware, getAdminJobs);
router.get("/:slug", getJobBySlug);
router.post("/", authMiddleware, requireAdminOrModerator, createJob);
router.put("/:id", authMiddleware, requireAdminOrModerator, updateJob);
router.delete("/:id", authMiddleware, adminMiddleware, deleteJob);

module.exports = router;
