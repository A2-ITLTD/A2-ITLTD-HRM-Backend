const GalleryOrder = require("../models/GalleryOrder");

const getGalleryOrder = async (req, res) => {
  try {
    const items = await GalleryOrder.find().sort({ order: 1 }).lean();

    return res.status(200).json({
      success: true,
      items: items.map((item) => ({
        publicId: item.publicId,
        order: item.order,
      })),
    });
  } catch (error) {
    console.error("Error fetching gallery order:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch gallery order",
    });
  }
};

const saveGalleryOrder = async (req, res) => {
  try {
    const { publicIds } = req.body;

    if (!Array.isArray(publicIds)) {
      return res.status(400).json({
        success: false,
        message: "publicIds must be an array",
      });
    }

    const ordered = [...new Set(publicIds.map(String).filter(Boolean))];
    const items = ordered.map((publicId, index) => ({
      publicId,
      order: index,
    }));

    await GalleryOrder.deleteMany({});
    if (items.length) await GalleryOrder.insertMany(items);

    return res.status(200).json({
      success: true,
      items,
    });
  } catch (error) {
    console.error("Error saving gallery order:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save gallery order",
    });
  }
};

module.exports = { getGalleryOrder, saveGalleryOrder };
