const Solution = require("../models/Solution");

const normalizeSlug = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const buildPayload = (body, { partial = false } = {}) => {
  const payload = {};
  const fields = [
    "groupId",
    "title",
    "key",
    "description",
    "icon",
    "path",
    "ctaLabel",
    "order",
    "isActive",
  ];

  fields.forEach((field) => {
    if (body[field] !== undefined) payload[field] = body[field];
  });

  if (!partial && body.slug && !body.path) {
    const slug = normalizeSlug(body.slug);
    if (slug) payload.path = `/services/${slug}`;
  }

  return payload;
};

const getSolutions = async (req, res) => {
  try {
    const solutions = await Solution.find({ isActive: true }).sort({
      groupId: 1,
      order: 1,
      createdAt: 1,
    });

    return res.status(200).json({
      success: true,
      count: solutions.length,
      solutions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch solutions",
      error: error.message,
    });
  }
};

const getAdminSolutions = async (req, res) => {
  try {
    const solutions = await Solution.find().sort({
      groupId: 1,
      order: 1,
      createdAt: 1,
    });

    return res.status(200).json({
      success: true,
      count: solutions.length,
      solutions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch solutions",
      error: error.message,
    });
  }
};

const createSolution = async (req, res) => {
  try {
    const { groupId, title } = req.body;
    if (!groupId || !title) {
      return res.status(400).json({
        success: false,
        message: "Please provide a group and a title",
      });
    }

    const solution = await Solution.create(buildPayload(req.body));
    return res.status(201).json({
      success: true,
      message: "Solution created successfully",
      solution,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create solution",
      error: error.message,
    });
  }
};

const updateSolution = async (req, res) => {
  try {
    const solution = await Solution.findById(req.params.id);
    if (!solution) {
      return res.status(404).json({
        success: false,
        message: "Solution not found",
      });
    }

    Object.assign(solution, buildPayload(req.body, { partial: true }));
    await solution.save();

    return res.status(200).json({
      success: true,
      message: "Solution updated successfully",
      solution,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update solution",
      error: error.message,
    });
  }
};

const deleteSolution = async (req, res) => {
  try {
    const solution = await Solution.findByIdAndDelete(req.params.id);
    if (!solution) {
      return res.status(404).json({
        success: false,
        message: "Solution not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Solution deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete solution",
      error: error.message,
    });
  }
};

module.exports = {
  getSolutions,
  getAdminSolutions,
  createSolution,
  updateSolution,
  deleteSolution,
};
