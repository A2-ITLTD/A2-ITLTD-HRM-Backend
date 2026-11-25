const SolutionGroup = require("../models/SolutionGroup");

const normalizeGroupId = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const getSolutionGroups = async (req, res) => {
  try {
    const groups = await SolutionGroup.find({ isActive: true }).sort({
      order: 1,
      createdAt: 1,
    });
    return res.status(200).json({ success: true, data: groups });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch solution groups",
      error: error.message,
    });
  }
};

const getAdminSolutionGroups = async (req, res) => {
  try {
    const groups = await SolutionGroup.find().sort({ order: 1, createdAt: 1 });
    return res.status(200).json({ success: true, data: groups });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch solution groups",
      error: error.message,
    });
  }
};

const createSolutionGroup = async (req, res) => {
  try {
    const { groupId, navTitle, title, eyebrow, headline, description, icon, order, isActive } =
      req.body;
    const normalizedId = normalizeGroupId(groupId);

    if (!normalizedId) {
      return res.status(400).json({
        success: false,
        message: "Please provide a group ID",
      });
    }

    const existing = await SolutionGroup.findOne({ groupId: normalizedId });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A group with this ID already exists",
      });
    }

    const group = await SolutionGroup.create({
      groupId: normalizedId,
      navTitle: navTitle || normalizedId.toUpperCase(),
      title: title || normalizedId,
      eyebrow: eyebrow || "Solutions",
      headline: headline || "",
      description: description || "",
      icon: icon || "Sparkles",
      order: Number.isFinite(Number(order)) ? Number(order) : 0,
      isActive: isActive !== undefined ? isActive : true,
    });

    return res.status(201).json({ success: true, data: group });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create solution group",
      error: error.message,
    });
  }
};

const updateSolutionGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { navTitle, title, eyebrow, headline, description, icon, order, isActive } =
      req.body;

    const group = await SolutionGroup.findById(id);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Solution group not found",
      });
    }

    if (navTitle !== undefined) group.navTitle = navTitle;
    if (title !== undefined) group.title = title;
    if (eyebrow !== undefined) group.eyebrow = eyebrow;
    if (headline !== undefined) group.headline = headline;
    if (description !== undefined) group.description = description;
    if (icon !== undefined) group.icon = icon;
    if (order !== undefined) group.order = Number(order);
    if (isActive !== undefined) group.isActive = isActive;

    await group.save();
    return res.status(200).json({ success: true, data: group });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update solution group",
      error: error.message,
    });
  }
};

const deleteSolutionGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const group = await SolutionGroup.findById(id);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: "Solution group not found",
      });
    }

    await SolutionGroup.findByIdAndDelete(id);
    return res.status(200).json({ success: true, message: "Group deleted" });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete solution group",
      error: error.message,
    });
  }
};

module.exports = {
  getSolutionGroups,
  getAdminSolutionGroups,
  createSolutionGroup,
  updateSolutionGroup,
  deleteSolutionGroup,
};
