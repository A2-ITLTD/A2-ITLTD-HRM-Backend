const express = require("express");
const {
  authMiddleware,
  adminMiddleware,
  requireAdminOrModerator,
} = require("../middleware/auth");
const {
  getTrackRecords,
  getAdminTrackRecords,
  createTrackRecord,
  updateTrackRecord,
  deleteTrackRecord,
} = require("../controllers/trackRecordsController");

const router = express.Router();

router.get("/", getTrackRecords);

router.get("/admin/all", authMiddleware, getAdminTrackRecords);

router.post("/", authMiddleware, requireAdminOrModerator, createTrackRecord);

router.put("/:id", authMiddleware, requireAdminOrModerator, updateTrackRecord);

router.delete("/:id", authMiddleware, adminMiddleware, deleteTrackRecord);

module.exports = router;
