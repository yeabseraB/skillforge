const { ObjectId } = require("mongodb");
const { projectsCollection } = require("../models/projectModel");

const validId = (id) => ObjectId.isValid(id) && String(new ObjectId(id)) === id;

async function getProjects(req, res) {
  try {
    const projects = await projectsCollection()
      .find({ userId: new ObjectId(req.user.id) })
      .sort({ updatedAt: -1, createdAt: -1 })
      .toArray();
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch projects" });
  }
}

async function getProjectById(req, res) {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid project ID" });
    const project = await projectsCollection().findOne({
      _id: new ObjectId(req.params.id),
      userId: new ObjectId(req.user.id),
    });
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch project" });
  }
}

function validateProject(body) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const technologies = Array.isArray(body.technologies)
    ? body.technologies.map((item) => String(item).trim()).filter(Boolean)
    : String(body.technologies || "").split(",").map((item) => item.trim()).filter(Boolean);
  const status = body.status || "In Progress";
  if (!title) return { error: "Project title is required" };
  if (title.length > 100) return { error: "Project title must be 100 characters or fewer" };
  if (description.length > 2000) return { error: "Description must be 2000 characters or fewer" };
  if (!["In Progress", "Completed", "Planned"].includes(status)) return { error: "Invalid project status" };
  for (const field of ["githubUrl", "liveUrl"]) {
    if (body[field]) {
      try {
        const url = new URL(body[field]);
        if (!["http:", "https:"].includes(url.protocol)) throw new Error();
      } catch {
        return { error: `${field === "githubUrl" ? "GitHub" : "Live"} URL must be a valid http(s) URL` };
      }
    }
  }
  return {
    value: {
      title, description, technologies, status,
      githubUrl: String(body.githubUrl || "").trim(),
      liveUrl: String(body.liveUrl || "").trim(),
    },
  };
}

async function createProject(req, res) {
  const parsed = validateProject(req.body);
  if (parsed.error) return res.status(400).json({ message: parsed.error });
  try {
    const now = new Date();
    const project = { ...parsed.value, userId: new ObjectId(req.user.id), createdAt: now, updatedAt: now };
    const result = await projectsCollection().insertOne(project);
    res.status(201).json({ ...project, _id: result.insertedId });
  } catch (error) {
    res.status(500).json({ message: "Failed to create project" });
  }
}

async function updateProject(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid project ID" });
  const parsed = validateProject(req.body);
  if (parsed.error) return res.status(400).json({ message: parsed.error });
  try {
    const result = await projectsCollection().findOneAndUpdate(
      { _id: new ObjectId(req.params.id), userId: new ObjectId(req.user.id) },
      { $set: { ...parsed.value, updatedAt: new Date() } },
      { returnDocument: "after" }
    );
    const project = result && (result.value || result);
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: "Failed to update project" });
  }
}

async function deleteProject(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid project ID" });
  try {
    const result = await projectsCollection().deleteOne({
      _id: new ObjectId(req.params.id),
      userId: new ObjectId(req.user.id),
    });
    if (!result.deletedCount) return res.status(404).json({ message: "Project not found" });
    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete project" });
  }
}

module.exports = { getProjects, getProjectById, createProject, updateProject, deleteProject };
