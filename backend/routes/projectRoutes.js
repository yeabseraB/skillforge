const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  getProjects, getProjectById, createProject, updateProject, deleteProject,
} = require("../controllers/projectController");

const router = express.Router();
router.use(protect);
router.route("/").get(getProjects).post(createProject);
router.route("/:id").get(getProjectById).put(updateProject).delete(deleteProject);

module.exports = router;
