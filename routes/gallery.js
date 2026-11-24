const express = require("express");
const { authMiddleware, adminMiddleware } = require("../middleware/auth");
const {
  getGalleryOrder,
  saveGalleryOrder,
} = require("../controllers/galleryController");

const router = express.Router();

router.get("/order", authMiddleware, getGalleryOrder);

router.put("/order", authMiddleware, adminMiddleware, saveGalleryOrder);

module.exports = router;
