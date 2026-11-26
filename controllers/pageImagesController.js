const PageImages = require("../models/PageImages");

const IMAGE_FIELDS = [
  "careersHero",
  "careersHeroPublicId",
  "careersSharedProgress",
  "careersSharedProgressPublicId",
  "aboutHero",
  "aboutHeroPublicId",
  "aboutTeamPortrait",
  "aboutTeamPortraitPublicId",
  "homeWhoWeAreImage",
  "homeWhoWeAreImagePublicId",
];

const getPageImages = async (req, res) => {
  try {
    const images = await PageImages.getSingleton();
    return res.status(200).json({ success: true, images });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch page images",
      error: error.message,
    });
  }
};

const updatePageImages = async (req, res) => {
  try {
    const images = await PageImages.getSingleton();
    IMAGE_FIELDS.forEach((field) => {
      if (req.body[field] !== undefined) images[field] = req.body[field];
    });
    await images.save();
    return res.status(200).json({
      success: true,
      message: "Page images updated successfully",
      images,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update page images",
      error: error.message,
    });
  }
};

module.exports = { getPageImages, updatePageImages };
