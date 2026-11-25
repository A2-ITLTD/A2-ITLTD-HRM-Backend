const express = require("express");
const { authMiddleware, requireAdminOrModerator } = require("../middleware/auth");
const {
  getPageImages,
  updatePageImages,
} = require("../controllers/pageImagesController");

const router = express.Router();

router.get("/", getPageImages);
router.put("/", authMiddleware, requireAdminOrModerator, updatePageImages);

module.exports = router;
