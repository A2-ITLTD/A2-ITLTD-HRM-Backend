require("dotenv").config();
const mongoose = require("mongoose");
const Solution = require("../models/Solution");

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const solutions = [
  { groupId: "digital-platforms", title: "Custom Web Development", description: "Websites and web applications shaped around your business.", icon: "Code2", path: "/contact?solution=custom-web-development", order: 0 },
  { groupId: "digital-platforms", title: "Software Development", description: "Purpose-built software for your products and workflows.", icon: "Layers", path: "/contact?solution=software-development", order: 1 },
  { groupId: "digital-platforms", title: "Mobile Applications", description: "Mobile experiences for your customers and teams.", icon: "Smartphone", path: "/services/mobile-app", order: 2 },
  { groupId: "digital-platforms", title: "EdTech Platforms", description: "Digital learning experiences for education and training.", icon: "GraduationCap", path: "/contact?solution=edtech-platforms", order: 3 },
  { groupId: "commerce-marketplaces", title: "eCommerce Solutions", description: "Online stores designed to support your business growth.", icon: "ShoppingBag", path: "/services/e-commerce", order: 0 },
  { groupId: "commerce-marketplaces", title: "Shopify Solutions", description: "Shopify storefronts, integrations, and improvements.", icon: "Store", path: "/services/shopify", order: 1 },
  { groupId: "commerce-marketplaces", title: "Amazon Marketplace", description: "Support for launching and growing on Amazon.", icon: "Package", path: "/services/amazon", order: 2 },
  { groupId: "commerce-marketplaces", title: "eBay Marketplace", description: "Marketplace setup and growth support for eBay.", icon: "ShoppingCart", path: "/services/e-bay", order: 3 },
  { groupId: "business-systems-ai", title: "ERP & Business Systems", description: "Connected systems to support your business operations.", icon: "Server", path: "/services/erp", order: 0 },
  { groupId: "business-systems-ai", title: "AI Integration", description: "Connect AI capabilities with your tools and workflows.", icon: "Brain", path: "/contact?solution=ai-integration", order: 1 },
  { groupId: "business-systems-ai", title: "AI Automation", description: "Streamline repetitive work with practical AI workflows.", icon: "Bot", path: "/contact?solution=ai-automation", order: 2 },
  { groupId: "business-systems-ai", title: "Cloud & Hosting", description: "Hosting and infrastructure for your digital products.", icon: "Cloud", path: "/services/server-hosting", order: 3 },
];

const seed = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not set in .env");
  }

  await mongoose.connect(process.env.MONGO_URI, {
    dbName: process.env.MONGO_DB_NAME || "a2it-database",
  });
  console.log("MongoDB connected");

  let created = 0;
  let updated = 0;

  for (const item of solutions) {
    const payload = {
      ...item,
      key: item.key || slugify(item.title),
      path: `/solutions/#${item.key || slugify(item.title)}`,
    };
    const existing = await Solution.findOne({ groupId: item.groupId, title: item.title });
    if (existing) {
      await Solution.updateOne({ _id: existing._id }, { $set: payload });
      updated += 1;
    } else {
      await Solution.create(payload);
      created += 1;
    }
  }

  console.log(`Solutions seeded — created: ${created}, updated: ${updated}`);
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
