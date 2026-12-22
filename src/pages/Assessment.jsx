
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchAssessment, submitAssessment } from "../services/api";
import "./Assessment.css";

function Assessment() {
  const { skillId } = useParams();

  const [assessment, setAssessment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Load assessment for the selected skill
  useEffect(() => {
    let active = true;

    if (!skillId) {
      setError("Please select a skill before starting an assessment.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setAssessment(null);
    setAnswers({});
    setResult(null);

    fetchAssessment(skillId)
      .then((data) => {
        if (active) setAssessment(data);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Could not load assessment.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [skillId]);

  // Select an answer
  const chooseAnswer = (questionId, optionIndex) => {
    setAnswers((current) => ({
      ...current,
      [questionId]: optionIndex,
    }));
  };

  // Submit assessment
  const handleSubmit = async () => {
    if (!assessment || !skillId) return;

    if (Object.keys(answers).length !== assessment.questions.length) {
      setError("Please answer every question before submitting.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const submitted = await submitAssessment(skillId, answers);
      setResult(submitted);
    } catch (err) {
      setError(err.message || "Could not submit assessment.");
    } finally {
      setSubmitting(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <main className="assessment-page">
        <p role="status">Loading assessment…</p>
      </main>
    );
  }

  // Missing skill ID or loading error
  if (error && !assessment) {
    return (
      <main className="assessment-page">
        <p className="assessment-error" role="alert">{error}</p>
        <Link to="/skills">Return to skills</Link>
      </main>
    );
  }

  if (!assessment) return null;

  // Results screen
  if (result) {
    return (
      <main className="assessment-page">
        <header className="assessment-header">
          <div>
            <h1>{assessment.title}</h1>
            <p>Your assessment result</p>
          </div>
        </header>

        <section className="results-section">
          <div className="results-card">
            <div className="results-icon">✓</div>

            <h2>Assessment Completed!</h2>

            <p className="results-message">
              Your answers have been checked and your result has been saved.
            </p>

            <div className="score-container">
              <div className="score-circle">
                <span>{result.score}%</span>
              </div>

              <div className="score-info">
                <h3>Your Score</h3>
                <p>
                  {result.correctCount} out of {result.totalQuestions} correct
                </p>
              </div>
            </div>

            <div className="assessment-review">
              {result.answers.map((answer, index) => (
                <article
                  className={`assessment-review-item ${
                    answer.isCorrect ? "correct" : "incorrect"
                  }`}
                  key={answer.questionId}
                >
                  <h3>{index + 1}. {answer.question}</h3>

                  <p>
                    Your answer: {answer.options[answer.selectedAnswer]}
                  </p>

                  {!answer.isCorrect && (
                    <p>
                      Correct answer: {answer.options[answer.correctAnswer]}
                    </p>
                  )}

                  <small>
                    {answer.isCorrect ? "Correct" : "Incorrect"} —{" "}
                    {answer.explanation}
                  </small>
                </article>
              ))}
            </div>

            <button
              className="start-assessment-btn"
              onClick={() => {
                setAnswers({});
                setResult(null);
                setError("");
              }}
            >
              Retake assessment
            </button>
          </div>
        </section>
      </main>
    );
  }

  // Assessment questions
  const answeredCount = Object.keys(answers).length;
  const totalQuestions = assessment.questions.length;
  const progress = totalQuestions
    ? Math.round((answeredCount / totalQuestions) * 100)
    : 0;

  return (
    <main className="assessment-page">
      <header className="assessment-header">
        <div>
          <h1>{assessment.title}</h1>
          <p>{assessment.description}</p>
        </div>
      </header>

      <section className="assessment-overview">
        <div className="overview-content">
          <h2>Check your frontend knowledge</h2>
          <p>
            Answer the questions below. Your score and answer explanations
            will appear after submission.
          </p>

          <div className="assessment-info">
            <span>📝 {totalQuestions} Questions</span>
            <span>📊 Multiple Choice</span>
          </div>
        </div>

        <div className="overview-icon" aria-hidden="true">
          📋
        </div>
      </section>

      {error && (
        <p className="assessment-error" role="alert">{error}</p>
      )}

      <section className="question-section">
        <div className="question-top">
          <span>{answeredCount} of {totalQuestions} answered</span>
          <span>{progress}% complete</span>
        </div>

        <div
          className="progress-bar"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        {assessment.questions.map((question, index) => (
          <article
            className="question-card assessment-question"
            key={question.id}
          >
            <h3>{index + 1}. {question.question}</h3>

            <div className="answer-options">
              {question.options.map((option, optionIndex) => (
                <button
                  type="button"
                  key={optionIndex}
                  className={`answer-option ${
                    answers[question.id] === optionIndex ? "selected" : ""
                  }`}
                  aria-pressed={answers[question.id] === optionIndex}
                  onClick={() =>
                    chooseAnswer(question.id, optionIndex)
                  }
                >
                  <span>{String.fromCharCode(65 + optionIndex)}</span>
                  {option}
                </button>
              ))}
            </div>
          </article>
        ))}

        <button
          className="start-assessment-btn assessment-submit"
          onClick={handleSubmit}
          disabled={
            submitting ||
            answeredCount !== totalQuestions ||
            totalQuestions === 0
          }
        >
          {submitting ? "Submitting…" : "Submit assessment"}
        </button>

        {answeredCount !== totalQuestions && (
          <p className="assessment-hint">
            Answer all questions to enable submission.
          </p>
        )}
      </section>
    </main>
  );
}

export default Assessment;
