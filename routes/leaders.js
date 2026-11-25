const express = require("express");
const {
  authMiddleware,
  adminMiddleware,
  requireAdminOrModerator,
} = require("../middleware/auth");
const {
  getLeaders,
  getAdminLeaders,
  createLeader,
  updateLeader,
  deleteLeader,
} = require("../controllers/leadersController");

const router = express.Router();

router.get("/", getLeaders);
router.get("/admin/all", authMiddleware, getAdminLeaders);
router.post("/", authMiddleware, requireAdminOrModerator, createLeader);
router.put("/:id", authMiddleware, requireAdminOrModerator, updateLeader);
router.delete("/:id", authMiddleware, adminMiddleware, deleteLeader);

module.exports = router;
