require("dotenv").config();
const mongoose = require("mongoose");
const Service = require("../models/Service");
const ServiceCategory = require("../models/ServiceCategory");
const ServicePageContent = require("../models/ServicePageContent");

const MONGO_URI = process.env.MONGO_URI;

const updates = [
  { path: "/services/erp", category: "systems", displayName: "Systems" },
  { path: "/services/server-hosting", category: "systems", displayName: "Systems" },
];

const migrate = async () => {
  if (!MONGO_URI) {
    throw new Error("MONGO_URI is not set");
  }

  await mongoose.connect(MONGO_URI, {
    dbName: process.env.MONGO_DB_NAME || "a2it-database",
  });
  console.log("✅ MongoDB connected");

  for (const update of updates) {
    const { path, ...changes } = update;

    if (changes.category && changes.displayName) {
      await ServiceCategory.updateOne(
        { name: changes.category },
        {
          $setOnInsert: {
            name: changes.category,
            displayName: changes.displayName,
            isActive: true,
          },
        },
        { upsert: true },
      );
      delete changes.displayName;
    }

    const result = await Service.updateOne({ path }, { $set: changes });
    console.log(
      result.matchedCount
        ? `✅ Updated ${path}: ${JSON.stringify(changes)}`
        : `⚠️  Not found: ${path}`,
    );
  }

  const removed = await Service.deleteOne({ path: "/services/design-development" });
  console.log(
    removed.deletedCount
      ? "✅ Deleted service: /services/design-development"
      : "⚠️  Service already absent: /services/design-development",
  );

  const contentRemoved = await ServicePageContent.deleteOne({
    key: "service--design-development",
  });
  console.log(
    contentRemoved.deletedCount
      ? "✅ Deleted page content: service--design-development"
      : "⚠️  Page content already absent: service--design-development",
  );

  await mongoose.disconnect();
  console.log("✅ Done");
};

migrate()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  });
