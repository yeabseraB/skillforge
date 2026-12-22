const { ObjectId } = require("mongodb");
const { usersCollection } = require("../models/userModel");
const { skillsCollection } = require("../models/skillModel");
const { projectsCollection } = require("../models/projectModel");

async function getDashboard(req, res) {
  try {
    const userId = new ObjectId(req.user.id);
    const [user, skills, projects] = await Promise.all([
      usersCollection().findOne({ _id: userId }, { projection: { password: 0 } }),
      skillsCollection().find({ user: req.user.id }).toArray(),
      projectsCollection().find({ userId }).sort({ updatedAt: -1, createdAt: -1 }).limit(5).toArray()
    ]);

    if (!user) return res.status(404).json({ message: "User not found" });

    const normalizedSkills = skills.map((skill) => ({
      ...skill,
      progress: Math.max(0, Math.min(100, Number(skill.progress) || 0))
    }));
    const overallProgress = normalizedSkills.length
      ? Math.round(normalizedSkills.reduce((sum, skill) => sum + skill.progress, 0) / normalizedSkills.length)
      : 0;
    const skillGaps = [...normalizedSkills]
      .filter((skill) => skill.progress < 70)
      .sort((a, b) => a.progress - b.progress)
      .slice(0, 3)
      .map((skill) => ({ id: skill._id, name: skill.name, progress: skill.progress, gap: 100 - skill.progress }));
    const nextFocus = skillGaps[0] || null;

    res.json({
      user: { id: user._id, name: user.name || "Learner", role: user.role || "" },
      summary: {
        overallProgress,
        skillsCount: normalizedSkills.length,
        projectsCount: await projectsCollection().countDocuments({ userId })
      },
      skills: normalizedSkills,
      projects,
      skillGaps,
      nextFocus
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ message: "Failed to load dashboard data" });
  }
}

module.exports = { getDashboard };
