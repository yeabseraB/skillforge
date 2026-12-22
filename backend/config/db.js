const dns = require("dns");

// Only override DNS if you really need to (some networks block SRV lookups).
// Set USE_PUBLIC_DNS=true in backend/.env to enable.
if (process.env.USE_PUBLIC_DNS === "true") {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}
const mongoose = require("mongoose");

async function connectDB() {
  const mongoURI = process.env.MONGO_URI || process.env.Mongo_URI;

  if (!mongoURI) {
    throw new Error(
      "MongoDB connection string is missing (set MONGO_URI or Mongo_URI)",
    );
  }

  await mongoose.connect(mongoURI, {
    serverSelectionTimeoutMS: 10000, // fail (and retry) after 10s instead of 30s
    family: 4, // IPv4 only: avoids slow/failed IPv6 lookups on some Windows networks
  });
  console.log("You successfully connected to MongoDB!");
}

function getDB() {
  if (!mongoose.connection.db) {
    throw new Error("MongoDB is not connected");
  }

  return mongoose.connection.db;
}

async function disconnectDB() {
  await mongoose.disconnect();
}

module.exports = {
  connectDB,
  getDB,
  disconnectDB,
  // Backward-compatible aliases
  connectToMongoDB: connectDB,
  disconnectFromMongoDB: disconnectDB,
};