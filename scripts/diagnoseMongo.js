const inheritedMongoUri = process.env.MONGO_URI;
const dotenvResult = require("dotenv").config();
const path = require("path");

const mongoose = require("mongoose");

async function diagnoseMongo() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error("MONGO_URI is missing from the environment/.env file.");
    process.exitCode = 1;
    return;
  }

  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    console.error("MONGO_URI is not a valid connection URL.");
    process.exitCode = 1;
    return;
  }

  const password = decodeURIComponent(parsed.password);
  const uriSource = inheritedMongoUri
    ? "pre-existing process environment (takes precedence over .env)"
    : dotenvResult.parsed?.MONGO_URI
      ? ".env"
      : "missing; the app's hardcoded fallback may be used";
  console.log("MongoDB URI details (credentials are not printed):", {
    uriSource,
    dotenvFile: path.resolve(".env"),
    protocol: parsed.protocol,
    host: parsed.hostname,
    database: parsed.pathname.slice(1) || "<not specified>",
    usernamePresent: Boolean(parsed.username),
    passwordPresent: Boolean(parsed.password),
    passwordLength: password.length,
    passwordContainsDot: password.includes("."),
    authSource: parsed.searchParams.get("authSource") || "default",
  });

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log("MongoDB connection and authentication succeeded.");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

diagnoseMongo().catch((error) => {
  console.error("Diagnostic failed:", error.message);
  process.exitCode = 1;
});
