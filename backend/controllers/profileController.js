const { ObjectId } = require("mongodb");
const { usersCollection } = require("../models/userModel");

const allowedFields = ["name", "role", "location", "bio", "goal"];

async function getProfile(req, res) {
  try {
    const user = await usersCollection().findOne(
      { _id: new ObjectId(req.user.id) },
      { projection: { password: 0 } }
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({
      id: user._id,
      name: user.name || "",
      email: user.email || "",
      role: user.role || "",
      location: user.location || "",
      bio: user.bio || "",
      goal: user.goal || "",
      joined: user.createdAt || null,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch profile" });
  }
}

async function updateProfile(req, res) {
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      if (typeof req.body[field] !== "string") {
        return res.status(400).json({ message: `${field} must be text` });
      }
      updates[field] = req.body[field].trim();
    }
  }
  if (updates.name !== undefined && !updates.name) {
    return res.status(400).json({ message: "Full name is required" });
  }
  if (updates.name && updates.name.length > 100) {
    return res.status(400).json({ message: "Name must be 100 characters or fewer" });
  }
  if (updates.role && updates.role.length > 100) {
    return res.status(400).json({ message: "Role must be 100 characters or fewer" });
  }
  if (updates.bio && updates.bio.length > 1000) {
    return res.status(400).json({ message: "Bio must be 1000 characters or fewer" });
  }
  if (updates.goal && updates.goal.length > 200) {
    return res.status(400).json({ message: "Career goal must be 200 characters or fewer" });
  }
  try {
    const result = await usersCollection().findOneAndUpdate(
      { _id: new ObjectId(req.user.id) },
      { $set: { ...updates, updatedAt: new Date() } },
      { returnDocument: "after", projection: { password: 0 } }
    );
    const user = result && (result.value || result);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({
      id: user._id,
      name: user.name || "",
      email: user.email || "",
      role: user.role || "",
      location: user.location || "",
      bio: user.bio || "",
      goal: user.goal || "",
      joined: user.createdAt || null,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update profile" });
  }
}

module.exports = { getProfile, updateProfile };
