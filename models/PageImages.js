const mongoose = require("mongoose");

const pageImagesSchema = new mongoose.Schema(
  {
    careersHero: { type: String, default: "" },
    careersHeroPublicId: { type: String, default: "" },
    careersSharedProgress: { type: String, default: "" },
    careersSharedProgressPublicId: { type: String, default: "" },
    aboutHero: { type: String, default: "" },
    aboutHeroPublicId: { type: String, default: "" },
    aboutTeamPortrait: { type: String, default: "" },
    aboutTeamPortraitPublicId: { type: String, default: "" },
    homeWhoWeAreImage: { type: String, default: "" },
    homeWhoWeAreImagePublicId: { type: String, default: "" },
    singleton: { type: String, default: "main", unique: true, immutable: true },
  },
  { timestamps: true },
);

pageImagesSchema.statics.getSingleton = async function () {
  let settings = await this.findOne({ singleton: "main" });
  if (!settings) {
    settings = await this.create({ singleton: "main" });
  }
  return settings;
};

module.exports =
  mongoose.models.PageImages || mongoose.model("PageImages", pageImagesSchema);
