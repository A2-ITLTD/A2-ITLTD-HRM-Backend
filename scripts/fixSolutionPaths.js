require("dotenv").config();
const mongoose = require("mongoose");
const Solution = require("../models/Solution");

const MONGO_URI = process.env.MONGO_URI;
const DB_NAME = process.env.MONGO_DB_NAME || "a2it-database";

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const fix = async () => {
  if (!MONGO_URI) throw new Error("MONGO_URI is not set");

  await mongoose.connect(MONGO_URI, { dbName: DB_NAME });
  console.log("MongoDB connected");

  const solutions = await Solution.find({});
  let updated = 0;

  for (const solution of solutions) {
    const key = solution.key || slugify(solution.title);
    const path = `/solutions/#${key}`;
    if (solution.key !== key || solution.path !== path) {
      solution.key = key;
      solution.path = path;
      await solution.save();
      updated += 1;
    }
  }

  console.log(`Updated ${updated} of ${solutions.length} solutions`);
  await mongoose.disconnect();
  process.exit(0);
};

fix().catch((error) => {
  console.error("Fix failed:", error.message);
  process.exit(1);
});
