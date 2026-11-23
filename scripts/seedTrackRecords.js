require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const TrackRecord = require("../models/TrackRecord");

const allPages = ["home", "about", "portfolio", "services"];

const defaults = [
  {
    key: "yearsOfExperience",
    label: "Years of experience",
    labelOverrides: { portfolio: "Years building digital solutions" },
    value: 5,
    suffix: "+",
    order: 1,
    isActive: true,
    countUp: true,
    duration: 2.2,
    placements: allPages,
  },
  {
    key: "projectsDelivered",
    label: "Projects delivered",
    labelOverrides: { portfolio: "Digital projects delivered" },
    value: 200,
    suffix: "+",
    order: 2,
    isActive: true,
    countUp: true,
    duration: 2.2,
    placements: allPages,
  },
  {
    key: "clientsWorldwide",
    label: "Clients worldwide",
    labelOverrides: {
      portfolio: "Clients served worldwide",
      services: "Happy clients",
    },
    value: 100,
    suffix: "+",
    order: 3,
    isActive: true,
    countUp: true,
    duration: 2.2,
    placements: allPages,
  },
  {
    key: "industriesServed",
    label: "Industries served",
    labelOverrides: {},
    value: 8,
    suffix: "+",
    order: 4,
    isActive: true,
    countUp: true,
    duration: 2.2,
    placements: ["home", "about", "portfolio"],
  },
  {
    key: "supportAvailable",
    label: "Support available",
    labelOverrides: {},
    value: 24,
    suffix: "/7",
    order: 5,
    isActive: true,
    countUp: true,
    duration: 2.2,
    placements: ["services"],
  },
];

const seedTrackRecords = async () => {
  await connectDB();

  for (const record of defaults) {
    await TrackRecord.findOneAndUpdate(
      { key: record.key },
      { $set: record },
      { upsert: true, new: true },
    );
  }

  await mongoose.connection.db
    .collection("trackrecords")
    .updateMany(
      {},
      { $unset: { prefix: "", displayOverride: "", description: "", icon: "" } },
    );

  console.log(`Seeded ${defaults.length} track records`);
  await mongoose.disconnect();
};

seedTrackRecords().catch(async (error) => {
  console.error("Track record seeding failed:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
