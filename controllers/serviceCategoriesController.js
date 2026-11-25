const ServiceCategory = require("../models/ServiceCategory");
const Service = require("../models/Service");

const DEFAULT_CATEGORIES = [
  { name: "development", displayName: "Development" },
  { name: "ecommerce", displayName: "eCommerce" },
  { name: "marketing", displayName: "Marketing" },
  { name: "design", displayName: "Design" },
  { name: "systems", displayName: "Systems" },
];

const normalizeCategory = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const ensureDefaultCategories = async () => {
  const existing = await ServiceCategory.find({ isActive: true });

  if (existing.length === 0) {
    await ServiceCategory.insertMany(DEFAULT_CATEGORIES);
    return ServiceCategory.find({ isActive: true }).sort({ order: 1, displayName: 1 });
  }

  return ServiceCategory.find({ isActive: true }).sort({ order: 1, displayName: 1 });
};

const getServiceCategories = async (req, res) => {
  try {
    const categories = await ensureDefaultCategories();

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch service categories",
      error: error.message,
    });
  }
};

const createServiceCategory = async (req, res) => {
  try {
    const { name, displayName, order } = req.body;
    const normalizedName = normalizeCategory(name);
    const resolvedDisplayName = String(displayName || name || "").trim();

    if (!normalizedName || !resolvedDisplayName) {
      return res.status(400).json({
        success: false,
        message: "Please provide both name and displayName",
      });
    }

    const existing = await ServiceCategory.findOne({ name: normalizedName });
    if (existing) {
      if (!existing.isActive) {
        existing.isActive = true;
        existing.displayName = resolvedDisplayName;
        await existing.save();
      }

      return res.status(200).json({
        success: true,
        message: "Service category already exists",
        category: existing,
      });
    }

    const category = new ServiceCategory({
      name: normalizedName,
      displayName: resolvedDisplayName,
      order: Number.isFinite(Number(order)) ? Number(order) : 0,
    });

    await category.save();

    return res.status(201).json({
      success: true,
      message: "Service category created successfully",
      category,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create service category",
      error: error.message,
    });
  }
};

const deleteServiceCategory = async (req, res) => {
  try {
    const { name } = req.params;
    const normalizedName = normalizeCategory(name);

    if (!normalizedName) {
      return res.status(400).json({
        success: false,
        message: "Please provide a category name",
      });
    }

    const assignedServices = await Service.countDocuments({
      category: normalizedName,
    });
    if (assignedServices > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete this category. ${assignedServices} service(s) still use it.`,
      });
    }

    const deletedCategory = await ServiceCategory.findOneAndDelete({
      name: normalizedName,
    });

    if (!deletedCategory) {
      return res.status(404).json({
        success: false,
        message: "Service category not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Service category deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete service category",
      error: error.message,
    });
  }
};

module.exports = {
  getServiceCategories,
  createServiceCategory,
  deleteServiceCategory,
  ensureDefaultCategories,
};
