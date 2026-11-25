require("dotenv").config();
const mongoose = require("mongoose");
const Service = require("../models/Service");
const ServiceCategory = require("../models/ServiceCategory");

const MONGO_URI = process.env.MONGO_URI;
const DB_NAME = process.env.MONGO_DB_NAME || "a2it-database";

const categories = [
  { name: "development", displayName: "Development", order: 1 },
  { name: "design", displayName: "Design", order: 2 },
  { name: "ai", displayName: "AI", order: 3 },
  { name: "marketing", displayName: "Marketing", order: 4 },
  { name: "ecommerce", displayName: "Ecommerce", order: 5 },
  { name: "systems", displayName: "System Hosting", order: 6 },
];

const services = [
  {
    title: "Custom Web Development",
    path: "/services/custom-web-development",
    category: "development",
    icon: "FaLaptopCode",
    description: "Custom websites and web applications built around your business needs.",
    features: ["Responsive design", "Custom web applications", "Performance optimisation"],
    order: 1,
  },
  {
    title: "Software Development",
    path: "/services/software-development",
    category: "development",
    icon: "FaLaptopCode",
    description: "Purpose-built software designed to support your workflows and growth.",
    features: ["Custom software", "System integration", "Ongoing support"],
    order: 2,
  },
  {
    title: "EdTech Platforms",
    path: "/services/edtech-platforms",
    category: "development",
    icon: "FaLaptopCode",
    description: "Digital learning platforms for education providers and growing teams.",
    features: ["Learning portals", "Course management", "Progress tracking"],
    order: 3,
  },
  {
    title: "WordPress Development",
    path: "/services/wordpress-development",
    category: "development",
    icon: "FaLaptopCode",
    description: "Custom WordPress websites, themes, and connected digital experiences.",
    features: ["Custom themes", "Plugin integration", "Content training"],
    order: 4,
  },
  {
    title: "Webflow Development",
    path: "/services/webflow-development",
    category: "development",
    icon: "FaLaptopCode",
    description: "Responsive Webflow websites designed for flexibility and easy publishing.",
    features: ["Responsive builds", "CMS setup", "Easy publishing"],
    order: 5,
  },
  {
    title: "Mobile App Designing & Development",
    path: "/services/mobile-app",
    category: "development",
    icon: "FaMobileAlt",
    description: "Mobile applications designed and developed for customers and teams.",
    features: ["iOS and Android", "UI design", "App deployment"],
    order: 6,
  },
  {
    title: "UI/UX Design",
    path: "/services/ui-ux-design",
    oldPath: "/services/design-development",
    category: "design",
    icon: "FaPalette",
    description: "Thoughtful interfaces and experiences that make complex products feel simple.",
    features: ["User research", "Interface design", "Prototype testing"],
    order: 1,
  },
  {
    title: "Social Media Marketing",
    path: "/services/social-media",
    category: "marketing",
    icon: "FaBullhorn",
    description: "Social strategy and content that builds your audience.",
    features: ["Content planning", "Community management", "Performance reporting"],
    order: 1,
  },
  {
    title: "Digital Marketing",
    path: "/services/digital-marketing",
    category: "marketing",
    icon: "FaChartLine",
    description: "Grow your reach through search, campaigns, and connected digital channels.",
    features: ["Campaign strategy", "Analytics", "Conversion tracking"],
    order: 2,
  },
  {
    title: "SEO / SEM / PPC",
    path: "/services/seo",
    category: "marketing",
    icon: "FaSearch",
    description: "Data-driven search marketing to boost your visibility and drive qualified traffic.",
    features: ["Search engine optimization", "Paid search (PPC)", "Keyword research"],
    order: 3,
  },
  {
    title: "Graphic Designing",
    path: "/services/graphic-design",
    oldTitle: "Graphic Design",
    category: "marketing",
    icon: "FaPalette",
    description: "Create clear, consistent visuals for your brand and digital products.",
    features: ["Brand identity", "Marketing visuals", "Design systems"],
    order: 4,
  },
  {
    title: "Consultations",
    path: "/services/consultation",
    oldTitle: "Consultation",
    category: "marketing",
    icon: "FaHeadset",
    description: "Discuss your goals and get guidance on the right digital approach.",
    features: ["Discovery sessions", "Strategy guidance", "Clear recommendations"],
    order: 5,
  },
  {
    title: "E-Commerce",
    path: "/services/e-commerce",
    category: "ecommerce",
    icon: "FaCartShopping",
    description: "Online stores and commerce experiences that make it easy for customers to buy.",
    features: ["Store design", "Payment integration", "Inventory tools"],
    order: 1,
  },
  {
    title: "Shopify",
    path: "/services/shopify",
    category: "ecommerce",
    icon: "FaShopify",
    description: "Professional Shopify store design, development, and optimization services.",
    features: ["Store setup", "Theme customisation", "App integration"],
    order: 2,
  },
  {
    title: "E-bay",
    path: "/services/e-bay",
    category: "ecommerce",
    icon: "FaEbay",
    description: "Set up, manage, and optimize your eBay store to reach more buyers.",
    features: ["Store setup", "Listing optimisation", "Order management"],
    order: 3,
  },
  {
    title: "Amazon",
    path: "/services/amazon",
    category: "ecommerce",
    icon: "FaAmazon",
    description: "Grow your Amazon business with Vendor Central, DSP, FBA, and marketing solutions.",
    features: ["Amazon Vendor Central", "Amazon FBA", "Amazon DSP & advertising"],
    order: 4,
  },
  {
    title: "AI Integration",
    path: "/services/ai-integration",
    category: "ai",
    icon: "FaBrain",
    description: "Connect AI capabilities with your products, tools, and business workflows.",
    features: ["AI strategy", "Tool integration", "Workflow design"],
    order: 1,
  },
  {
    title: "AI Automation",
    path: "/services/ai-automation",
    category: "ai",
    icon: "FaCog",
    description: "Use AI to streamline repetitive tasks and make everyday processes more efficient.",
    features: ["Process automation", "AI assistants", "Workflow optimisation"],
    order: 2,
  },
  {
    title: "ERP System Development",
    path: "/services/erp",
    category: "systems",
    icon: "FaVectorSquare",
    description: "Tailor-made ERP systems to streamline and automate your business operations.",
    features: ["Custom ERP development", "Process automation", "Reporting & analytics"],
    order: 1,
  },
  {
    title: "Server and Hosting Services",
    path: "/services/server-hosting",
    category: "systems",
    icon: "FaServer",
    description: "Reliable, secure, and scalable hosting and server management for your applications.",
    features: ["Managed hosting", "Server setup & maintenance", "Security & backups"],
    order: 2,
  },
];

const seed = async () => {
  if (!MONGO_URI) throw new Error("MONGO_URI is not set");

  await mongoose.connect(MONGO_URI, { dbName: DB_NAME });
  console.log("✅ MongoDB connected");

  for (const category of categories) {
    await ServiceCategory.updateOne(
      { name: category.name },
      { $set: { displayName: category.displayName, order: category.order, isActive: true } },
      { upsert: true },
    );
  }
  console.log(`✅ ${categories.length} categories ensured`);

  let created = 0;
  let updated = 0;

  for (const item of services) {
    const { oldPath, oldTitle, ...data } = item;
    const match = [];
    if (data.path) match.push({ path: data.path });
    if (oldPath) match.push({ path: oldPath });
    if (data.title) match.push({ title: data.title });
    if (oldTitle) match.push({ title: oldTitle });

    const existing = await Service.findOne({ $or: match });

    if (existing) {
      existing.title = data.title;
      existing.path = data.path;
      existing.category = data.category;
      existing.icon = data.icon;
      existing.order = data.order;
      existing.isActive = true;
      existing.showInMenu = true;
      if (!existing.description) existing.description = data.description;
      if (!existing.features || existing.features.length === 0) existing.features = data.features;
      await existing.save();
      updated += 1;
    } else {
      await Service.create({ ...data, isActive: true, showInMenu: true });
      created += 1;
    }
  }
  console.log(`✅ Services seeded: ${created} created, ${updated} updated`);

  const leftovers = await Service.countDocuments({ category: "e-commerce" });
  if (leftovers === 0) {
    const removed = await ServiceCategory.deleteOne({ name: "e-commerce" });
    console.log(removed.deletedCount ? "✅ Removed duplicate category: e-commerce" : "⚠️  e-commerce category already absent");
  } else {
    console.log(`⚠️  Kept e-commerce category (${leftovers} service(s) still use it)`);
  }

  await mongoose.disconnect();
  console.log("✅ Done");
};

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Seed failed:", error.message);
    process.exit(1);
  });
