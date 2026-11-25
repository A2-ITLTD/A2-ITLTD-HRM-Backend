const Leader = require("../models/Leader");
const { cloudinary } = require("../config/cloudinary");

const getLeaders = async (req, res) => {
  try {
    const limit = Number(req.query.limit);
    let query = Leader.find({ isActive: true }).sort({ order: 1, createdAt: 1 });
    if (Number.isFinite(limit) && limit > 0) query = query.limit(limit);
    const leaders = await query;

    return res.status(200).json({
      success: true,
      count: leaders.length,
      data: leaders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch leadership team",
      error: error.message,
    });
  }
};

const getAdminLeaders = async (req, res) => {
  try {
    const leaders = await Leader.find().sort({ order: 1, createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: leaders.length,
      data: leaders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch leadership team",
      error: error.message,
    });
  }
};

const createLeader = async (req, res) => {
  try {
    const { name, title, image, publicId, order, isActive } = req.body;

    if (!name || !title) {
      return res.status(400).json({
        success: false,
        message: "Please provide a name and title",
      });
    }

    const leader = new Leader({
      name,
      title,
      image: image || "",
      publicId: publicId || "",
      order: Number.isFinite(Number(order)) ? Number(order) : 0,
      isActive: isActive !== undefined ? isActive : true,
    });

    await leader.save();

    return res.status(201).json({
      success: true,
      message: "Team member created successfully",
      data: leader,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create team member",
      error: error.message,
    });
  }
};

const updateLeader = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, title, image, publicId, order, isActive } = req.body;

    const leader = await Leader.findById(id);
    if (!leader) {
      return res.status(404).json({
        success: false,
        message: "Team member not found",
      });
    }

    if (name !== undefined) leader.name = name;
    if (title !== undefined) leader.title = title;
    if (image !== undefined) leader.image = image;
    if (publicId !== undefined) leader.publicId = publicId;
    if (order !== undefined) leader.order = Number(order);
    if (isActive !== undefined) leader.isActive = isActive;

    await leader.save();

    return res.status(200).json({
      success: true,
      message: "Team member updated successfully",
      data: leader,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update team member",
      error: error.message,
    });
  }
};

const deleteLeader = async (req, res) => {
  try {
    const { id } = req.params;
    const leader = await Leader.findById(id);

    if (!leader) {
      return res.status(404).json({
        success: false,
        message: "Team member not found",
      });
    }

    if (leader.publicId) {
      await cloudinary.uploader.destroy(leader.publicId);
    }

    await Leader.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Team member deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete team member",
      error: error.message,
    });
  }
};

module.exports = {
  getLeaders,
  getAdminLeaders,
  createLeader,
  updateLeader,
  deleteLeader,
};
