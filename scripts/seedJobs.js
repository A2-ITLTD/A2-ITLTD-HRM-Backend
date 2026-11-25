require("dotenv").config();
const mongoose = require("mongoose");
const Job = require("../models/Job");

const MONGO_URI = process.env.MONGO_URI;
const DB_NAME = process.env.MONGO_DB_NAME || "a2it-database";

const jobs = [
  {
    title: "Training & Development Assistant",
    shift: "Night Shift",
    deadline: "30 Nov, 2026",
    location: "Dhaka, Bangladesh",
    employmentType: "Full-time",
    description:
      "Support the planning and delivery of training programmes, coordinate sessions, and help our teams grow through structured learning.",
    salary: "Negotiable",
    benefits: [
      "Flexible working hours",
      "Health insurance",
      "Learning and development support",
    ],
    responsibilities: [
      "Coordinate training schedules and participant lists",
      "Prepare session materials and track attendance",
      "Collect feedback and summarise training outcomes",
    ],
    requirements: [
      "Strong organisation and communication skills",
      "Comfortable working night-shift hours",
      "Prior HR or training support experience is a plus",
    ],
    order: 1,
  },
  {
    title: "Business Development Analyst – Night Shift",
    shift: "Night Shift",
    deadline: "30 Nov, 2026",
    location: "Dhaka, Bangladesh",
    employmentType: "Full-time",
    description:
      "Research opportunities, support proposals, and help the business development team turn leads into long-term partnerships.",
    salary: "Negotiable",
    benefits: [
      "Night-shift allowance",
      "Performance bonuses",
      "Career growth support",
    ],
    responsibilities: [
      "Research prospective clients and market trends",
      "Prepare proposal and presentation material",
      "Track leads and follow up with potential clients",
    ],
    requirements: [
      "Analytical mindset and attention to detail",
      "Good written and verbal communication",
      "Willingness to work night-shift hours",
    ],
    order: 2,
  },
];

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const seed = async () => {
  if (!MONGO_URI) throw new Error("MONGO_URI is not set");

  await mongoose.connect(MONGO_URI, { dbName: DB_NAME });
  console.log("MongoDB connected");

  for (const item of jobs) {
    const slug = slugify(item.title);
    await Job.updateOne(
      { slug },
      { $set: { ...item, slug }, $setOnInsert: { isActive: true } },
      { upsert: true },
    );
  }
  console.log(`Seeded ${jobs.length} jobs`);

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
