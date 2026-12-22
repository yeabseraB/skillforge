
const { ObjectId } = require("mongodb");

const {
  getOrCreateAssessment,
  assessmentResultsCollection
} = require("../models/assessmentModel");

const { skillsCollection } = require("../models/skillModel");

// Find the requested skill and make sure it belongs to the logged-in user.
async function getOwnedSkill(req, res) {
  const { skillId } = req.params;

  if (!ObjectId.isValid(skillId)) {
    res.status(400).json({ message: "Invalid skill ID" });
    return null;
  }

  const skill = await skillsCollection().findOne({
    _id: new ObjectId(skillId),
    user: req.user.id
  });

  if (!skill) {
    res.status(404).json({ message: "Skill not found" });
    return null;
  }

  return skill;
}

// Load the assessment for the selected skill.
async function getAssessment(req, res) {
  try {
    const skill = await getOwnedSkill(req, res);

    if (!skill) return;

    const assessment = await getOrCreateAssessment(skill);

    if (!assessment) {
      return res.status(404).json({
        message: `An assessment is not available for ${skill.name} yet.`
      });
    }

    // Never send correct answers or explanations before submission.
    res.json({
      id: assessment._id,
      skillId: skill._id,
      skillName: skill.name,
      title: assessment.title,
      description: assessment.description,
      questions: assessment.questions.map(
        ({ id, difficulty, question, options }) => ({
          id,
          difficulty,
          question,
          options
        })
      )
    });
  } catch (error) {
    console.error("Get assessment error:", error);
    res.status(500).json({ message: "Failed to load assessment" });
  }
}

// Grade and save the submitted assessment.
async function submitAssessment(req, res) {
  try {
    const skill = await getOwnedSkill(req, res);

    if (!skill) return;

    const assessment = await getOrCreateAssessment(skill);

    if (!assessment) {
      return res.status(404).json({
        message: `An assessment is not available for ${skill.name} yet.`
      });
    }

    const answers = req.body.answers;

    if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
      return res.status(400).json({
        message: "Answers must be provided as an object"
      });
    }

    const questionIds = new Set(
      assessment.questions.map((question) => question.id)
    );

    const submittedIds = Object.keys(answers);

    // Require an answer for every question and reject unexpected question IDs.
    if (
      submittedIds.length !== assessment.questions.length ||
      submittedIds.some((id) => !questionIds.has(id))
    ) {
      return res.status(400).json({
        message: "Please answer every question before submitting"
      });
    }

    const reviewedAnswers = [];

    for (const question of assessment.questions) {
      const selectedAnswer = Number(answers[question.id]);

      if (
        !Number.isInteger(selectedAnswer) ||
        selectedAnswer < 0 ||
        selectedAnswer >= question.options.length
      ) {
        return res.status(400).json({
          message: `Invalid answer for ${question.id}`
        });
      }

      const isCorrect = selectedAnswer === question.correctAnswer;

      reviewedAnswers.push({
        questionId: question.id,
        question: question.question,
        options: question.options,
        selectedAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        explanation: question.explanation
      });
    }

    const correctCount = reviewedAnswers.filter(
      (answer) => answer.isCorrect
    ).length;

    const result = {
      userId: new ObjectId(req.user.id),
      skillId: skill._id,
      skillName: skill.name,
      assessmentId: assessment._id,
      assessmentTitle: assessment.title,
      answers: reviewedAnswers,
      correctCount,
      totalQuestions: assessment.questions.length,
      score: Math.round(
        (correctCount / assessment.questions.length) * 100
      ),
      submittedAt: new Date()
    };

    const saved = await assessmentResultsCollection().insertOne(result);

    res.status(201).json({
      ...result,
      _id: saved.insertedId
    });
  } catch (error) {
    console.error("Submit assessment error:", error);
    res.status(500).json({ message: "Failed to submit assessment" });
  }
}

module.exports = {
  getAssessment,
  submitAssessment
};
