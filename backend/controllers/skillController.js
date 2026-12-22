const { ObjectId } = require("mongodb");
const { skillsCollection } = require("../models/skillModel");

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

const validId = (id) => ObjectId.isValid(id) && String(new ObjectId(id)) === id;

// Skills are stored with `user: <string user id>`, the same field the
// dashboard controller already queries, so both pages see the same data.
const ownedBy = (req) => ({ user: req.user.id });

function parseSkill(body, { partial = false } = {}) {
  const out = {};

  if (!partial || body.name !== undefined) {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) return { error: "Skill name is required" };
    if (name.length > 80) return { error: "Skill name must be 80 characters or fewer" };
    out.name = name;
  }
  if (!partial || body.category !== undefined) {
    out.category = String(body.category || "General").trim().slice(0, 60) || "General";
  }
  if (!partial || body.level !== undefined) {
    const level = body.level || "Beginner";
    if (!LEVELS.includes(level)) return { error: `Level must be one of: ${LEVELS.join(", ")}` };
    out.level = level;
  }
  if (!partial || body.progress !== undefined) {
    const progress = Number(body.progress ?? 0);
    if (!Number.isFinite(progress) || progress < 0 || progress > 100) {
      return { error: "Progress must be a number between 0 and 100" };
    }
    out.progress = Math.round(progress);
  }
  if (!partial || body.description !== undefined) {
    out.description = String(body.description || "").trim().slice(0, 1000);
  }
  return { value: out };
}

// GET /api/skills
const getSkills = async (req, res) => {
  try {
    const skills = await skillsCollection()
      .find(ownedBy(req))
      .sort({ createdAt: -1 })
      .toArray();
    res.status(200).json(skills);
  } catch (error) {
    console.error("getSkills error:", error);
    res.status(500).json({ message: "Failed to fetch skills" });
  }
};

// GET /api/skills/:id
const getSkillById = async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid skill ID" });
    const skill = await skillsCollection().findOne({
      _id: new ObjectId(req.params.id),
      ...ownedBy(req),
    });
    if (!skill) return res.status(404).json({ message: "Skill not found" });
    res.status(200).json(skill);
  } catch (error) {
    console.error("getSkillById error:", error);
    res.status(500).json({ message: "Failed to fetch skill" });
  }
};

// POST /api/skills
const createSkill = async (req, res) => {
  const parsed = parseSkill(req.body || {});
  if (parsed.error) return res.status(400).json({ message: parsed.error });
  try {
    const now = new Date();
    const skill = { ...parsed.value, user: req.user.id, createdAt: now, updatedAt: now };
    const result = await skillsCollection().insertOne(skill);
    res.status(201).json({ ...skill, _id: result.insertedId });
  } catch (error) {
    console.error("createSkill error:", error);
    res.status(500).json({ message: "Failed to create skill" });
  }
};

// PUT /api/skills/:id
const updateSkill = async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid skill ID" });
  const parsed = parseSkill(req.body || {}, { partial: true });
  if (parsed.error) return res.status(400).json({ message: parsed.error });
  try {
    const result = await skillsCollection().findOneAndUpdate(
      { _id: new ObjectId(req.params.id), ...ownedBy(req) },
      { $set: { ...parsed.value, updatedAt: new Date() } },
      { returnDocument: "after" }
    );
    const skill = result && (result.value || result);
    if (!skill || !skill._id) return res.status(404).json({ message: "Skill not found" });
    res.status(200).json(skill);
  } catch (error) {
    console.error("updateSkill error:", error);
    res.status(500).json({ message: "Failed to update skill" });
  }
};

// DELETE /api/skills/:id
const deleteSkill = async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid skill ID" });
  try {
    const result = await skillsCollection().deleteOne({
      _id: new ObjectId(req.params.id),
      ...ownedBy(req),
    });
    if (!result.deletedCount) return res.status(404).json({ message: "Skill not found" });
    res.status(200).json({ message: "Skill deleted successfully" });
  } catch (error) {
    console.error("deleteSkill error:", error);
    res.status(500).json({ message: "Failed to delete skill" });
  }
};

module.exports = { getSkills, getSkillById, createSkill, updateSkill, deleteSkill };