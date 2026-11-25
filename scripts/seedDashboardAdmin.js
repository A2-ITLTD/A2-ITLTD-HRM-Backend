require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

const EMAIL = "admin@a2itltd.com";
const PASSWORD = "Admin@123";

const seedDashboardAdmin = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not set");
  }

  await mongoose.connect(process.env.MONGO_URI, {
    dbName: process.env.MONGO_DB_NAME || "a2it-database",
  });

  let user = await User.findOne({ email: EMAIL });

  if (!user) {
    user = new User({
      name: "Easy Admin",
      email: EMAIL,
      role: "admin",
      isActive: true,
      password: PASSWORD,
    });
  } else {
    user.password = PASSWORD;
    user.role = "admin";
    user.isActive = true;
  }

  await user.save();

  console.log("✅ Dashboard admin ready");
  console.log(`   Email: ${EMAIL}`);
  console.log(`   Password: ${PASSWORD}`);

  await mongoose.disconnect();
};

seedDashboardAdmin()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Failed:", error.message);
    process.exit(1);
  });
