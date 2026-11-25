const express = require("express");
const {
  authMiddleware,
  adminMiddleware,
  requireAdminOrModerator,
} = require("../middleware/auth");
const {
  getSolutionGroups,
  getAdminSolutionGroups,
  createSolutionGroup,
  updateSolutionGroup,
  deleteSolutionGroup,
} = require("../controllers/solutionGroupsController");

const router = express.Router();

router.get("/", getSolutionGroups);
router.get("/admin/all", authMiddleware, getAdminSolutionGroups);
router.post("/", authMiddleware, requireAdminOrModerator, createSolutionGroup);
router.put("/:id", authMiddleware, requireAdminOrModerator, updateSolutionGroup);
router.delete("/:id", authMiddleware, adminMiddleware, deleteSolutionGroup);

module.exports = router;
