
const Skill = require("../models/skillModel");

// GET /api/skills
// Get all skills belonging to the logged-in user
const getSkills = async (req, res) => {
  try {
    const skills = await Skill.find({ user: req.user.id });

    res.status(200).json(skills);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch skills",
      error: error.message,
    });
  }
};

// GET /api/skills/:id
// Get one skill
const getSkillById = async (req, res) => {
  try {
    const skill = await Skill.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!skill) {
      return res.status(404).json({
        message: "Skill not found",
      });
    }

    res.status(200).json(skill);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch skill",
      error: error.message,
    });
  }
};

// POST /api/skills
// Create a skill
const createSkill = async (req, res) => {
  try {
    const { name, category, level, progress, description } = req.body; //conatins info sent by frontend 

    const skill = await Skill.create({
      name,
      category,
      level,
      progress,
      description,
      user: req.user.id,
    });

    res.status(201).json(skill);
  } catch (error) {
    res.status(400).json({
      message: "Failed to create skill",
      error: error.message,
    });
  }
};

// PUT /api/skills/:id
// Update a skill
const updateSkill = async (req, res) => {
  try {
    const skill = await Skill.findOneAndUpdate(
      {
        _id: req.params.id, // gets value from url
        user: req.user.id,
      },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!skill) {
      return res.status(404).json({
        message: "Skill not found",
      });
    }

    res.status(200).json(skill);
  } catch (error) {
    res.status(400).json({
      message: "Failed to update skill",
      error: error.message,
    });
  }
};

// DELETE /api/skills/:id
// Delete a skill
const deleteSkill = async (req, res) => {
  try {
    const skill = await Skill.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!skill) {
      return res.status(404).json({
        message: "Skill not found",
      });
    }

    res.status(200).json({
      message: "Skill deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete skill",
      error: error.message,
    });
  }
};

module.exports = {
  getSkills,
  getSkillById,
  createSkill,
  updateSkill,
  deleteSkill,
};
