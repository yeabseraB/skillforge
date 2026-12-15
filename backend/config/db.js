const dns = require("dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);
const mongoose = require("mongoose");

async function connectDB() {
  const mongoURI = process.env.MONGO_URI || process.env.Mongo_URI;

  if (!mongoURI) {
    throw new Error(
      "MongoDB connection string is missing (set MONGO_URI or Mongo_URI)",
    );
  }

  await mongoose.connect(mongoURI);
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