const cloudinary = require("cloudinary").v2;
const multer = require("multer");
const GalleryOrder = require("../models/GalleryOrder");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

const uploadMedia = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/") || file.mimetype.startsWith("video/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image or video files are allowed"));
    }
  },
});

const CLOUDINARY_FOLDERS = {
  employees: "a2it/employees",
  blogs: "a2it/blog/images",
  portfolio: "a2it/portfolio",
  services: "a2it/services",
  users: "a2it/users",
  clients: "a2it/clients",
  leadership: "a2it/leadership",
  gallery: "a2it/gallery",
  settings: "a2it/settings",
  pages: "a2it/pages",
  general: "a2it/general",
};

const uploadToCloudinary = (fileBuffer, folder) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "auto",
        quality: "auto",
        fetch_format: "auto",
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(result);
      },
    );

    uploadStream.end(fileBuffer);
  });
};

const ensureFile = (req, res) => {
  if (!req.file) {
    res.status(400).json({ success: false, error: "No image provided" });
    return false;
  }
  return true;
};

const uploadImageByType = async (req, res) => {
  try {
    if (!ensureFile(req, res)) return;

    const uploadType = req.params.type?.toLowerCase() || "general";
    const folder = CLOUDINARY_FOLDERS[uploadType] || CLOUDINARY_FOLDERS.general;
    const result = await uploadToCloudinary(req.file.buffer, folder);

    return res.json({
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      folder,
    });
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    return res.status(500).json({ success: false, error: "Upload failed" });
  }
};

const uploadToFixedFolder = (folderKey, errorLabel) => {
  return async (req, res) => {
    try {
      if (!ensureFile(req, res)) return;

      const result = await uploadToCloudinary(
        req.file.buffer,
        CLOUDINARY_FOLDERS[folderKey],
      );

      return res.json({
        success: true,
        url: result.secure_url,
        publicId: result.public_id,
        folder: CLOUDINARY_FOLDERS[folderKey],
      });
    } catch (error) {
      console.error(`Error uploading ${errorLabel} image:`, error);
      return res.status(500).json({ success: false, error: "Server error" });
    }
  };
};

const uploadGalleryMedia = async (req, res) => {
  try {
    if (!ensureFile(req, res)) return;

    const folder = CLOUDINARY_FOLDERS.gallery;
    const result = await uploadToCloudinary(req.file.buffer, folder);

    return res.json({
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      folder,
      resourceType: result.resource_type,
    });
  } catch (error) {
    console.error("Error uploading gallery media:", error);
    return res.status(500).json({ success: false, error: "Server error" });
  }
};

const uploadEmployeeImage = uploadToFixedFolder("employees", "employee");
const uploadBlogImage = uploadToFixedFolder("blogs", "blog");
const uploadPortfolioImage = uploadToFixedFolder("portfolio", "portfolio");
const uploadServiceImage = uploadToFixedFolder("services", "service");
const uploadClientLogoImage = uploadToFixedFolder("clients", "client logo");
const uploadLeadershipImage = uploadToFixedFolder("leadership", "team member");
const uploadSettingsImage = uploadToFixedFolder("settings", "site settings");
const uploadPageImage = uploadToFixedFolder("pages", "page image");

const listPortfolioResources = async (req, res) => {
  try {
    const prefix = CLOUDINARY_FOLDERS.portfolio;
    const resources = await cloudinary.api.resources({
      type: "upload",
      prefix,
      max_results: 200,
    });

    return res.json({ success: true, resources: resources.resources });
  } catch (error) {
    console.error("Error listing Cloudinary resources:", error);
    return res
      .status(500)
      .json({ success: false, error: "Failed to list resources" });
  }
};

const listMediaResources = async (req, res) => {
  try {
    const folder = String(req.query.folder || "").trim();
    const prefix = folder || "a2it/";

    const fetchResources = async (resourceType) => {
      const result = await cloudinary.api.resources({
        type: "upload",
        resource_type: resourceType,
        prefix,
        max_results: 500,
      });

      return result.resources || [];
    };

    let resources = [];

    if (
      prefix.startsWith("a2it/blog") ||
      prefix.startsWith("a2it/gallery") ||
      prefix.startsWith("a2it/general")
    ) {
      const [images, videos] = await Promise.all([
        fetchResources("image"),
        fetchResources("video"),
      ]);

      resources = [...images, ...videos].sort((a, b) => {
        const aTime = new Date(a.created_at || 0).getTime();
        const bTime = new Date(b.created_at || 0).getTime();
        return bTime - aTime;
      });
    } else {
      resources = await fetchResources("image");
    }

    return res.json({
      success: true,
      resources,
      items: resources,
      next_cursor: null,
    });
  } catch (error) {
    console.error("Error listing media resources:", error);
    return res
      .status(500)
      .json({ success: false, error: "Failed to list media resources" });
  }
};

const listDocumentResources = async (req, res) => {
  try {
    const prefix = String(req.query.folder || "a2it/").trim() || "a2it/";
    const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60;

    const fetchForType = async (type) => {
      try {
        const result = await cloudinary.api.resources({
          type,
          resource_type: "raw",
          prefix,
          max_results: 500,
        });
        return result.resources || [];
      } catch (error) {
        console.error(`Failed to list ${type} raw resources:`, error.message);
        return [];
      }
    };

    const [uploads, authenticated] = await Promise.all([
      fetchForType("upload"),
      fetchForType("authenticated"),
    ]);

    const resources = [...uploads, ...authenticated]
      .map((resource) => {
        const isAuthenticated = resource.type === "authenticated";
        const url = isAuthenticated
          ? cloudinary.utils.private_download_url(
              resource.public_id,
              resource.format,
              {
                resource_type: "raw",
                type: "authenticated",
                expires_at: expiresAt,
              },
            )
          : resource.secure_url;

        return {
          ...resource,
          secure_url: url,
          signedUrl: url,
          isAuthenticated,
        };
      })
      .sort((a, b) =>
        String(b.created_at || "").localeCompare(String(a.created_at || "")),
      );

    return res.json({
      success: true,
      resources,
      items: resources,
      next_cursor: null,
    });
  } catch (error) {
    console.error("Error listing document resources:", error);
    return res
      .status(500)
      .json({ success: false, error: "Failed to list documents" });
  }
};

// Public gallery listing for the marketing site (About page "Company Gallery").
// No auth: it only ever exposes images from the gallery/general folders that
// admins upload from the dashboard. New uploads land in a2it/gallery; a2it/general
// is included because earlier uploads (before the gallery folder existed) live there.
const listPublicGalleryResources = async (req, res) => {
  try {
    const folders = ["a2it/gallery", "a2it/general"];

    const lists = await Promise.all(
      folders.map(async (prefix) => {
        const results = await Promise.all(
          ["image", "video"].map(async (resourceType) => {
            try {
              const result = await cloudinary.api.resources({
                type: "upload",
                resource_type: resourceType,
                prefix,
                max_results: 500,
              });
              return result.resources || [];
            } catch (err) {
              console.error(`Error listing ${prefix} (${resourceType}):`, err);
              return [];
            }
          }),
        );
        return results.flat();
      }),
    );

    const byId = new Map();
    lists.flat().forEach((resource) => {
      if (resource?.public_id) byId.set(resource.public_id, resource);
    });

    const resources = Array.from(byId.values()).sort((a, b) => {
      const aTime = new Date(a.created_at || 0).getTime();
      const bTime = new Date(b.created_at || 0).getTime();
      return bTime - aTime;
    });

    let orderMap = new Map();
    try {
      const orderDocs = await GalleryOrder.find().sort({ order: 1 }).lean();
      orderMap = new Map(orderDocs.map((item) => [item.publicId, item.order]));
    } catch (error) {
      console.error("Error loading gallery order:", error);
    }

    resources.sort((a, b) => {
      const aOrder = orderMap.has(a.public_id)
        ? orderMap.get(a.public_id)
        : Number.MAX_SAFE_INTEGER;
      const bOrder = orderMap.has(b.public_id)
        ? orderMap.get(b.public_id)
        : Number.MAX_SAFE_INTEGER;
      if (aOrder !== bOrder) return aOrder - bOrder;
      return (
        new Date(b.created_at || 0).getTime() -
        new Date(a.created_at || 0).getTime()
      );
    });

    return res.json({ success: true, resources });
  } catch (error) {
    console.error("Error listing public gallery resources:", error);
    return res
      .status(500)
      .json({ success: false, error: "Failed to list gallery" });
  }
};

const deletePortfolioResource = async (req, res) => {
  try {
    const publicId = String(req.query.publicId || "").trim();
    const resourceType = String(req.query.type || "image") === "video" ? "video" : "image";

    if (!publicId) {
      return res.status(400).json({
        success: false,
        error: "publicId is required",
      });
    }

    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });

    return res.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error("Error deleting Cloudinary resource:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to delete resource",
    });
  }
};

module.exports = {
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
};
