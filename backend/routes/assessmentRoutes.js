
const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  getAssessment,
  submitAssessment
} = require("../controllers/assessmentController");

const router = express.Router();

router.use(protect);

// Get the assessment for a specific skill.
router.get("/:skillId", getAssessment);

// Submit answers for a specific skill's assessment.
router.post("/:skillId/submit", submitAssessment);

module.exports = router;
