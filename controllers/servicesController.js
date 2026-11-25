const Service = require("../models/Service");
const ServiceCategory = require("../models/ServiceCategory");
const ServicePageContent = require("../models/ServicePageContent");

const normalizeCategory = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const normalizePath = (value) => {
  const path = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\/+$/, "");

  return path.startsWith("/services/") ? path : "";
};

const ensureServiceCategory = async (category) => {
  const normalizedCategory = normalizeCategory(category);

  if (!normalizedCategory) return null;

  const existing = await ServiceCategory.findOne({ name: normalizedCategory });

  if (existing) return existing;

  const displayName = normalizedCategory
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  const categoryDoc = new ServiceCategory({
    name: normalizedCategory,
    displayName: displayName || normalizedCategory,
  });

  await categoryDoc.save();
  return categoryDoc;
};

const getServices = async (req, res) => {
  try {
    const { category } = req.query;

    const filter = { isActive: true };
    if (category && category !== "all") filter.category = category;

    const services = await Service.find(filter).sort({
      order: 1,
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch services",
      error: error.message,
    });
  }
};

const getAdminServices = async (req, res) => {
  try {
    const services = await Service.find().sort({ order: 1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: services.length,
      services,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch services",
      error: error.message,
    });
  }
};

const createService = async (req, res) => {
  try {
    const {
      title,
      description,
      icon,
      features,
      category,
      path,
      color,
      image,
      order,
      isActive,
      showInMenu,
    } = req.body;

    const normalizedPath = normalizePath(path);

    if (!title || !description || !icon || !features || !category || !normalizedPath) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields and a path like /services/my-service",
      });
    }

    const existing = await Service.findOne({ path: normalizedPath });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A service with this path already exists",
      });
    }

    const newService = new Service({
      title,
      description,
      icon,
      features,
      category,
      path: normalizedPath,
      color: color || "bg-[#0066ff]",
      image: image || "",
      order: Number.isFinite(Number(order)) ? Number(order) : 0,
      isActive: isActive !== undefined ? isActive : true,
      showInMenu: showInMenu !== undefined ? showInMenu : true,
    });

    await newService.save();
    await ensureServiceCategory(category);

    return res.status(201).json({
      success: true,
      message: "Service created successfully",
      service: newService,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create service",
      error: error.message,
    });
  }
};

const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      icon,
      features,
      category,
      path,
      color,
      image,
      order,
      isActive,
      showInMenu,
    } = req.body;

    const service = await Service.findById(id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    const oldPath = service.path;
    const normalizedPath =
      path !== undefined ? normalizePath(path) : oldPath;

    if (path !== undefined && !normalizedPath) {
      return res.status(400).json({
        success: false,
        message: "Path must look like /services/my-service",
      });
    }

    if (normalizedPath !== oldPath) {
      const clash = await Service.findOne({
        path: normalizedPath,
        _id: { $ne: id },
      });
      if (clash) {
        return res.status(409).json({
          success: false,
          message: "A service with this path already exists",
        });
      }
    }

    if (title) service.title = title;
    if (description) service.description = description;
    if (icon) service.icon = icon;
    if (features) service.features = features;
    if (category) service.category = category;
    if (normalizedPath) service.path = normalizedPath;
    if (color) service.color = color;
    if (image !== undefined) service.image = image;
    if (order !== undefined && order !== "") service.order = Number(order);
    if (isActive !== undefined) service.isActive = isActive;
    if (showInMenu !== undefined) service.showInMenu = showInMenu;

    await service.save();

    if (normalizedPath !== oldPath) {
      const oldKey = `service--${String(oldPath || "").replace(/^\/services\//, "")}`;
      const newKey = `service--${String(normalizedPath || "").replace(/^\/services\//, "")}`;
      const alreadyExists = await ServicePageContent.findOne({ key: newKey });
      if (!alreadyExists) {
        const previousContent = await ServicePageContent.findOne({ key: oldKey });
        if (previousContent) {
          await ServicePageContent.create({
            key: newKey,
            data: previousContent.data,
          });
        }
      }
    }

    if (category) {
      await ensureServiceCategory(category);
    }

    return res.status(200).json({
      success: true,
      message: "Service updated successfully",
      service,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update service",
      error: error.message,
    });
  }
};

const deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await Service.findById(id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    await Service.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete service",
      error: error.message,
    });
  }
};

module.exports = {
  getServices,
  getAdminServices,
  createService,
  updateService,
  deleteService,
};
