const express = require("express");
const { authMiddleware } = require("../middleware/auth");
const {
  upload,
  uploadMedia,
  uploadImageByType,
  uploadGalleryMedia,
  uploadEmployeeImage,
  uploadBlogImage,
  uploadPortfolioImage,
  uploadServiceImage,
  uploadClientLogoImage,
  uploadLeadershipImage,
  uploadSettingsImage,
  uploadPageImage,
  listPortfolioResources,
  listMediaResources,
  listDocumentResources,
  listPublicGalleryResources,
  deletePortfolioResource,
} = require("../controllers/uploadController");

const router = express.Router();

router.post(
  "/image/:type",
  authMiddleware,
  upload.single("image"),
  uploadImageByType,
);
router.post(
  "/gallery/media",
  authMiddleware,
  uploadMedia.single("image"),
  uploadGalleryMedia,
);
router.post(
  "/employees",
  authMiddleware,
  upload.single("image"),
  uploadEmployeeImage,
);
router.post("/blogs", authMiddleware, upload.single("image"), uploadBlogImage);
router.post(
  "/portfolio",
  authMiddleware,
  upload.single("image"),
  uploadPortfolioImage,
);
router.post(
  "/services",
  authMiddleware,
  upload.single("image"),
  uploadServiceImage,
);
router.post(
  "/clients",
  authMiddleware,
  upload.single("image"),
  uploadClientLogoImage,
);
router.post(
  "/leadership",
  authMiddleware,
  upload.single("image"),
  uploadLeadershipImage,
);
router.post(
  "/settings",
  authMiddleware,
  upload.single("image"),
  uploadSettingsImage,
);
router.post(
  "/pages",
  authMiddleware,
  upload.single("image"),
  uploadPageImage,
);
router.get("/portfolio/list", authMiddleware, listPortfolioResources);
router.get("/media/list", authMiddleware, listMediaResources);
router.get("/documents/list", authMiddleware, listDocumentResources);
// Public: powers the About page "Company Gallery" (no auth required).
router.get("/gallery", listPublicGalleryResources);
router.delete("/portfolio", authMiddleware, deletePortfolioResource);

module.exports = router;
