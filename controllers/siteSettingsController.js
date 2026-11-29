const SiteSettings = require("../models/SiteSettings");

/**
 * Public: return the current site settings. The public marketing site calls
 * this to render the logo, favicon, contact info and social links.
 */
const getSiteSettings = async (req, res) => {
  try {
    const settings = await SiteSettings.getSingleton();
    return res.status(200).json({ success: true, settings });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch site settings",
      error: error.message,
    });
  }
};

/**
 * Admin/Moderator: update the singleton settings document. Only the fields
 * present in the request body are changed.
 */
const updateSiteSettings = async (req, res) => {
  try {
    const settings = await SiteSettings.getSingleton();

    const {
      siteName,
      description,
      logo,
      logoPublicId,
      favicon,
      faviconPublicId,
      email,
      phone,
      whatsapp,
      address,
      latitude,
      longitude,
      social,
      showPackagesOnHomepage,
    } = req.body;

    if (siteName !== undefined) settings.siteName = siteName;
    if (description !== undefined) settings.description = description;
    if (logo !== undefined) settings.logo = logo;
    if (logoPublicId !== undefined) settings.logoPublicId = logoPublicId;
    if (favicon !== undefined) settings.favicon = favicon;
    if (faviconPublicId !== undefined)
      settings.faviconPublicId = faviconPublicId;
    if (email !== undefined) settings.email = email;
    if (phone !== undefined) settings.phone = phone;
    if (whatsapp !== undefined) settings.whatsapp = whatsapp;
    if (address !== undefined) settings.address = address;
    if (latitude !== undefined && latitude !== "") {
      const value = Number(latitude);
      if (!Number.isFinite(value) || value < -90 || value > 90) {
        return res.status(400).json({
          success: false,
          message: "Latitude must be between -90 and 90",
        });
      }
      settings.latitude = value;
    }
    if (longitude !== undefined && longitude !== "") {
      const value = Number(longitude);
      if (!Number.isFinite(value) || value < -180 || value > 180) {
        return res.status(400).json({
          success: false,
          message: "Longitude must be between -180 and 180",
        });
      }
      settings.longitude = value;
    }

    if (showPackagesOnHomepage !== undefined) {
      settings.showPackagesOnHomepage = Boolean(showPackagesOnHomepage);
    }

    if (social && typeof social === "object") {
      settings.social = {
        facebook:
          social.facebook !== undefined
            ? social.facebook
            : settings.social?.facebook || "",
        twitter:
          social.twitter !== undefined
            ? social.twitter
            : settings.social?.twitter || "",
        linkedin:
          social.linkedin !== undefined
            ? social.linkedin
            : settings.social?.linkedin || "",
        instagram:
          social.instagram !== undefined
            ? social.instagram
            : settings.social?.instagram || "",
        youtube:
          social.youtube !== undefined
            ? social.youtube
            : settings.social?.youtube || "",
      };
    }

    await settings.save();

    return res.status(200).json({
      success: true,
      message: "Site settings updated successfully",
      settings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update site settings",
      error: error.message,
    });
  }
};

module.exports = { getSiteSettings, updateSiteSettings };
