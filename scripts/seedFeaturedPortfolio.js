require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Portfolio = require("../models/Portfolio");

const featuredProjects = [
  {
    match: /^AppleBD/i,
    homeImage: "/AppleBD Premium E-Commerce Showcase.png",
    imageAlt: "AppleBD premium eCommerce showcase",
    homeCategory: "Premium eCommerce",
    homeDetail:
      "A polished online shopping experience for Apple products and accessories.",
    highlights: [
      { label: "Built for", value: "Everyday tech shoppers" },
      { label: "Product focus", value: "Apple devices & accessories" },
      { label: "Experience", value: "Browse and discover" },
      { label: "Platform", value: "Online storefront" },
    ],
  },
  {
    match: /^Asian Clothify/i,
    homeImage: "/Asian Clothify Wholesale Showcase.png",
    imageAlt: "Asian Clothify wholesale showcase",
    homeCategory: "Wholesale fashion",
    homeDetail:
      "A wholesale platform connecting customers with clothing and apparel products.",
    highlights: [],
  },
  {
    match: /^Pickob/i,
    homeImage: "/Pickob E-Commerce Showcase.png",
    imageAlt: "Pickob eCommerce showcase",
    homeCategory: "eCommerce",
    homeDetail:
      "A modern eCommerce storefront designed for a smooth browsing experience.",
    highlights: [],
  },
  {
    match: /^BestBuyersView/i,
    homeImage: "/Best Buyers View Portfolio Showcase.png",
    imageAlt: "Best Buyers portfolio showcase",
    homeCategory: "Online shopping",
    homeDetail:
      "A customer-friendly shopping experience built to make discovering products easy.",
    highlights: [],
  },
  {
    match: /^Samudera/i,
    homeImage: "/Samudera Cargo Logistics Showcase.png",
    imageAlt: "Samudera Cargo logistics showcase",
    homeCategory: "Cargo & logistics",
    homeDetail:
      "A clear digital presence for cargo, shipping, and logistics services.",
    highlights: [],
  },
];

const seed = async () => {
  await connectDB();

  await Portfolio.updateMany({ featured: true }, { $set: { featured: false } });

  let seeded = 0;

  for (let index = 0; index < featuredProjects.length; index += 1) {
    const config = featuredProjects[index];
    const portfolio = await Portfolio.findOne({ title: config.match });

    if (!portfolio) {
      console.error(`Not found: ${config.match}`);
      continue;
    }

    portfolio.featured = true;
    portfolio.featuredOrder = index;
    portfolio.homeImage = config.homeImage;
    portfolio.imageAlt = config.imageAlt;
    portfolio.homeCategory = config.homeCategory;
    portfolio.homeDetail = config.homeDetail;
    portfolio.highlights = config.highlights;

    await portfolio.save();
    seeded += 1;
    console.log(`#${index + 1} ${portfolio.title}`);
  }

  console.log(`Seeded ${seeded} featured portfolio projects.`);
  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error("Failed to seed featured projects:", error.message);
  await mongoose.disconnect();
  process.exit(1);
});
