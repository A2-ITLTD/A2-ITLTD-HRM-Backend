require("dotenv").config();
const mongoose = require("mongoose");
const SolutionGroup = require("../models/SolutionGroup");

const MONGO_URI = process.env.MONGO_URI;
const DB_NAME = process.env.MONGO_DB_NAME || "a2it-database";

const groups = [
  {
    groupId: "digital-platforms",
    navTitle: "DIGITAL PLATFORMS",
    title: "Digital platforms",
    eyebrow: "Build and scale",
    headline: "Platforms built around the way your business works.",
    description:
      "Websites, web applications, and mobile products designed to be useful from day one and flexible enough to grow with you.",
    icon: "FaLaptopCode",
    order: 1,
  },
  {
    groupId: "commerce-marketplaces",
    navTitle: "COMMERCE & MARKETPLACES",
    title: "Commerce & marketplaces",
    eyebrow: "Sell everywhere",
    headline: "Commerce experiences that turn visits into customers.",
    description:
      "Stores, storefronts, and marketplace accounts built to make buying simple and give you room to reach new audiences.",
    icon: "FaShoppingBag",
    order: 2,
  },
  {
    groupId: "business-systems-ai",
    navTitle: "BUSINESS SYSTEMS & AI",
    title: "Business systems & AI",
    eyebrow: "Work smarter",
    headline: "Systems and intelligence that keep work moving.",
    description:
      "Connected business systems, practical AI, and reliable infrastructure that make everyday operations easier.",
    icon: "FaCog",
    order: 3,
  },
];

const seed = async () => {
  if (!MONGO_URI) throw new Error("MONGO_URI is not set");

  await mongoose.connect(MONGO_URI, { dbName: DB_NAME });
  console.log("MongoDB connected");

  for (const group of groups) {
    await SolutionGroup.updateOne(
      { groupId: group.groupId },
      { $set: group, $setOnInsert: { isActive: true } },
      { upsert: true },
    );
  }
  console.log(`Solution groups seeded: ${groups.length}`);

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
