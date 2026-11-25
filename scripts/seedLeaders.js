require("dotenv").config();
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const Leader = require("../models/Leader");
const { cloudinary } = require("../config/cloudinary");

const MONGO_URI = process.env.MONGO_URI;
const DB_NAME = process.env.MONGO_DB_NAME || "a2it-database";
const PUBLIC_DIR = path.resolve(__dirname, "../../A2-ITLTD-HRM/public");

const members = [
  { name: "Avijit Lasker", title: "Founder", file: "avijit.png", order: 1 },
  { name: "Tanni Rani Saha", title: "CEO", file: "tanni.png", order: 2 },
  {
    name: "Minhajur Rahman Fahime",
    title: "Digital Marketing Executive",
    file: "Minhajur.png",
    order: 3,
  },
  {
    name: "Indra Ghosh",
    title: "Web Developer",
    file: "indra.png",
    order: 4,
  },
  {
    name: "Ashik Mahamud",
    title: "Digital Marketing Executive & HR",
    file: "ashik.png",
    order: 5,
  },
];

const seed = async () => {
  if (!MONGO_URI) throw new Error("MONGO_URI is not set");

  await mongoose.connect(MONGO_URI, { dbName: DB_NAME });
  console.log("✅ MongoDB connected");

  for (const member of members) {
    const existing = await Leader.findOne({ name: member.name });
    if (existing) {
      console.log(`⚠️  Already exists: ${member.name}`);
      continue;
    }

    const filePath = path.join(PUBLIC_DIR, member.file);
    if (!fs.existsSync(filePath)) {
      console.log(`⚠️  Image missing, created without photo: ${member.name}`);
      await Leader.create({
        name: member.name,
        title: member.title,
        order: member.order,
        isActive: true,
      });
      continue;
    }

    const uploaded = await cloudinary.uploader.upload(filePath, {
      folder: "a2it/leadership",
      resource_type: "auto",
      quality: "auto",
      fetch_format: "auto",
    });

    await Leader.create({
      name: member.name,
      title: member.title,
      image: uploaded.secure_url,
      publicId: uploaded.public_id,
      order: member.order,
      isActive: true,
    });

    console.log(`✅ Added ${member.name}`);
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
