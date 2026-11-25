const Portfolio = require("../models/Portfolio");

const getPortfolios = async (req, res) => {
  try {
    const { category } = req.query;

    const filter = { isActive: true };
    if (category && category !== "All") {
      filter.category = category;
    }

    const portfolios = await Portfolio.find(filter).sort({
      order: 1,
      createdAt: 1,
    });

    return res.status(200).json({
      success: true,
      count: portfolios.length,
      portfolios,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch portfolio items",
      error: error.message,
    });
  }
};

const getAdminPortfolios = async (req, res) => {
  try {
    const portfolios = await Portfolio.find().sort({ order: 1, createdAt: 1 });

    return res.status(200).json({
      success: true,
      count: portfolios.length,
      portfolios,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch portfolio items",
      error: error.message,
    });
  }
};

const FEATURED_LIMIT = 5;

const getFeaturedPortfolios = async (req, res) => {
  try {
    const items = await Portfolio.find({ featured: true, isActive: true })
      .sort({ featuredOrder: 1, order: 1 })
      .limit(FEATURED_LIMIT)
      .lean();

    const projects = items.map((item) => ({
      _id: item._id,
      title: item.title,
      image: item.homeImage || item.image,
      imageAlt: item.imageAlt || item.title,
      category: item.homeCategory || item.category?.[0] || "",
      detail: item.homeDetail || item.description,
      highlights: item.highlights || [],
      link: item.link || "",
    }));

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch featured projects",
      error: error.message,
    });
  }
};

const saveFeaturedOrder = async (req, res) => {
  try {
    const { orderedIds } = req.body;

    if (!Array.isArray(orderedIds) || orderedIds.length > FEATURED_LIMIT) {
      return res.status(400).json({
        success: false,
        message: `Provide at most ${FEATURED_LIMIT} featured portfolio IDs`,
      });
    }

    await Portfolio.bulkWrite(
      orderedIds.map((id, index) => ({
        updateOne: {
          filter: { _id: id },
          update: { $set: { featured: true, featuredOrder: index } },
        },
      })),
    );

    return res.status(200).json({
      success: true,
      message: "Homepage featured order updated successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to save featured order",
      error: error.message,
    });
  }
};

const createPortfolio = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      image,
      images,
      link,
      client,
      duration,
      teamSize,
      role,
      challenge,
      solution,
      technologies,
      features,
      result,
      metrics,
      featured,
      featuredOrder,
      homeImage,
      imageAlt,
      homeCategory,
      homeDetail,
      highlights,
    } = req.body;

    if (!title || !description || !category || !image) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    if (featured) {
      const featuredCount = await Portfolio.countDocuments({ featured: true });
      if (featuredCount >= FEATURED_LIMIT) {
        return res.status(400).json({
          success: false,
          message: `Only ${FEATURED_LIMIT} projects can be featured on the homepage. Unfeature one first.`,
        });
      }
    }

    const newPortfolio = new Portfolio({
      title,
      description,
      category,
      image,
      images: images || [],
      link: link || "",
      client: client || "",
      duration: duration || "",
      teamSize: teamSize || "",
      role: role || "",
      challenge: challenge || "",
      solution: solution || "",
      technologies: technologies || [],
      features: features || [],
      result: result || "",
      metrics: metrics || [],
      featured: featured || false,
      featuredOrder: featuredOrder || 0,
      homeImage: homeImage || "",
      imageAlt: imageAlt || "",
      homeCategory: homeCategory || "",
      homeDetail: homeDetail || "",
      highlights: highlights || [],
    });

    await newPortfolio.save();

    return res.status(201).json({
      success: true,
      message: "Portfolio item created successfully",
      portfolio: newPortfolio,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create portfolio item",
      error: error.message,
    });
  }
};

const updatePortfolio = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      category,
      image,
      images,
      link,
      client,
      duration,
      teamSize,
      role,
      challenge,
      solution,
      technologies,
      features,
      result,
      metrics,
      featured,
      featuredOrder,
      homeImage,
      imageAlt,
      homeCategory,
      homeDetail,
      highlights,
      isActive,
    } = req.body;

    const portfolio = await Portfolio.findById(id);

    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: "Portfolio item not found",
      });
    }

    if (featured === true && !portfolio.featured) {
      const featuredCount = await Portfolio.countDocuments({ featured: true });
      if (featuredCount >= FEATURED_LIMIT) {
        return res.status(400).json({
          success: false,
          message: `Only ${FEATURED_LIMIT} projects can be featured on the homepage. Unfeature one first.`,
        });
      }
    }

    if (title) portfolio.title = title;
    if (description) portfolio.description = description;
    if (category) portfolio.category = category;
    if (image) portfolio.image = image;
    if (images) portfolio.images = images;
    if (link) portfolio.link = link;
    if (client) portfolio.client = client;
    if (duration) portfolio.duration = duration;
    if (teamSize) portfolio.teamSize = teamSize;
    if (role) portfolio.role = role;
    if (challenge) portfolio.challenge = challenge;
    if (solution) portfolio.solution = solution;
    if (technologies) portfolio.technologies = technologies;
    if (features) portfolio.features = features;
    if (result) portfolio.result = result;
    if (metrics) portfolio.metrics = metrics;
    if (featured !== undefined) portfolio.featured = featured;
    if (featuredOrder !== undefined) portfolio.featuredOrder = featuredOrder;
    if (homeImage !== undefined) portfolio.homeImage = homeImage;
    if (imageAlt !== undefined) portfolio.imageAlt = imageAlt;
    if (homeCategory !== undefined) portfolio.homeCategory = homeCategory;
    if (homeDetail !== undefined) portfolio.homeDetail = homeDetail;
    if (highlights !== undefined) portfolio.highlights = highlights;
    if (isActive !== undefined) portfolio.isActive = isActive;

    await portfolio.save();

    return res.status(200).json({
      success: true,
      message: "Portfolio item updated successfully",
      portfolio,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update portfolio item",
      error: error.message,
    });
  }
};

const reorderPortfolios = async (req, res) => {
  try {
    const { orderedIds } = req.body;

    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide an array of ordered portfolio IDs",
      });
    }

    // Persist the new position of each item based on its index in the array
    await Portfolio.bulkWrite(
      orderedIds.map((id, index) => ({
        updateOne: {
          filter: { _id: id },
          update: { $set: { order: index } },
        },
      })),
    );

    return res.status(200).json({
      success: true,
      message: "Portfolio order updated successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to reorder portfolio items",
      error: error.message,
    });
  }
};

const deletePortfolio = async (req, res) => {
  try {
    const { id } = req.params;

    const portfolio = await Portfolio.findById(id);

    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: "Portfolio item not found",
      });
    }

    await Portfolio.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Portfolio item deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete portfolio item",
      error: error.message,
    });
  }
};

module.exports = {
  getPortfolios,
  getAdminPortfolios,
  getFeaturedPortfolios,
  saveFeaturedOrder,
  createPortfolio,
  updatePortfolio,
  reorderPortfolios,
  deletePortfolio,
};
