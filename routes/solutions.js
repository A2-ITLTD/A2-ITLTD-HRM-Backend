const express = require("express");
const {
  authMiddleware,
  adminMiddleware,
  requireAdminOrModerator,
} = require("../middleware/auth");
const {
  getSolutions,
  getAdminSolutions,
  createSolution,
  updateSolution,
  deleteSolution,
} = require("../controllers/solutionsController");

const router = express.Router();

router.get("/", getSolutions);
router.get("/admin/all", authMiddleware, getAdminSolutions);
router.post("/", authMiddleware, requireAdminOrModerator, createSolution);
router.put("/:id", authMiddleware, requireAdminOrModerator, updateSolution);
router.delete("/:id", authMiddleware, adminMiddleware, deleteSolution);

module.exports = router;
