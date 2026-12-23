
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

  const questions = assessment?.questions || [];
  const totalQuestions = questions.length;
  const answeredCount = Object.keys(answers).length;
  const progress = totalQuestions
    ? Math.round((answeredCount / totalQuestions) * 100)
    : 0;

  const chooseAnswer = (questionId, optionIndex) => {
    setAnswers((current) => ({
      ...current,
      [questionId]: optionIndex,
    }));
    setError("");
  };

  const handleSubmit = async () => {
    if (!assessment || !skillId) return;

    if (answeredCount !== totalQuestions) {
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

  if (loading) {
    return (
      <main className="assessment-page">
        <div className="assessment-container">
          <div className="assessment-state">
            <div className="assessment-spinner" />
            <p>Preparing your assessment...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error && !assessment) {
    return (
      <main className="assessment-page">
        <div className="assessment-container">
          <div className="assessment-state">
            <div className="assessment-state-icon">!</div>
            <h2>Assessment unavailable</h2>
            <p className="assessment-error" role="alert">{error}</p>
            <Link to="/skills" className="assessment-back-button">
              Return to Skills
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!assessment) return null;

  // =====================================
  // RESULTS SCREEN
  // =====================================

  if (result) {
    const correctCount = Number(result.correctCount) || 0;
    const score = Math.max(0, Math.min(100, Number(result.score) || 0));
    const resultAnswers = result.answers || [];

    let performance = "Keep practicing";
    let performanceText =
      "Review the explanations and continue strengthening your understanding.";

    if (score >= 80) {
      performance = "Excellent work!";
      performanceText =
        "You have demonstrated a strong understanding of this skill. Keep building on what you know.";
    } else if (score >= 60) {
      performance = "Good progress!";
      performanceText =
        "You understand many of the concepts. Review the questions you missed to improve further.";
    }

    return (
      <main className="assessment-page">
        <div className="assessment-container">
          <Link
            to={`/skills/${skillId}`}
            className="assessment-back-link"
          >
            ← Back to skill
          </Link>

          <header className="assessment-page-header">
            <span className="assessment-eyebrow">ASSESSMENT RESULTS</span>
            <h1>{assessment.title}</h1>
            <p>Your assessment has been completed and your result is saved.</p>
          </header>

          <section className="results-card">
            <div className="results-success-icon">✓</div>

            <h2>Assessment completed!</h2>
            <p className="results-message">
              Here is a breakdown of your performance.
            </p>

            <div className="results-score-area">
              <div
                className="score-circle"
                style={{ "--score": `${score}%` }}
                role="img"
                aria-label={`Your score is ${score} percent`}
              >
                <div className="score-circle-inner">
                  <strong>{score}%</strong>
                  <span>YOUR SCORE</span>
                </div>
              </div>

              <div className="score-summary">
                <span className="score-summary-label">YOUR PERFORMANCE</span>
                <h3>{performance}</h3>
                <p>{performanceText}</p>
                <div className="score-stat">
                  <strong>{correctCount}</strong>
                  <span>correct out of {result.totalQuestions}</span>
                </div>
              </div>
            </div>

            <div className="results-metrics">
              <div>
                <strong>{result.totalQuestions}</strong>
                <span>Total questions</span>
              </div>
              <div>
                <strong>{correctCount}</strong>
                <span>Correct answers</span>
              </div>
              <div>
                <strong>{Math.max(0, result.totalQuestions - correctCount)}</strong>
                <span>Incorrect answers</span>
              </div>
            </div>
          </section>

          <section className="assessment-review-section">
            <div className="review-heading">
              <div>
                <span className="assessment-eyebrow">LEARNING REVIEW</span>
                <h2>Review your answers</h2>
                <p>Learn from each answer and understand the explanations.</p>
              </div>
              <span className="review-count">
                {resultAnswers.length} questions
              </span>
            </div>

            <div className="assessment-review">
              {resultAnswers.map((answer, index) => (
                <article
                  className={`assessment-review-item ${
                    answer.isCorrect ? "correct" : "incorrect"
                  }`}
                  key={answer.questionId || index}
                >
                  <div className="review-question-top">
                    <span>QUESTION {index + 1}</span>
                    <span className={`review-status ${
                      answer.isCorrect ? "correct" : "incorrect"
                    }`}>
                      {answer.isCorrect ? "✓ Correct" : "✕ Incorrect"}
                    </span>
                  </div>

                  <h3>{answer.question}</h3>

                  <div className="review-answer">
                    <span>Your answer</span>
                    <p>{answer.options?.[answer.selectedAnswer] ?? "Not available"}</p>
                  </div>

                  {!answer.isCorrect && (
                    <div className="review-answer correct-answer">
                      <span>Correct answer</span>
                      <p>{answer.options?.[answer.correctAnswer] ?? "Not available"}</p>
                    </div>
                  )}

                  {answer.explanation && (
                    <div className="review-explanation">
                      <strong>Explanation</strong>
                      <p>{answer.explanation}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>

          <div className="results-actions">
            <button
              type="button"
              className="assessment-primary-button"
              onClick={() => {
                setAnswers({});
                setResult(null);
                setError("");
              }}
            >
              Retake assessment
            </button>

            <Link
              to={`/skills/${skillId}`}
              className="assessment-secondary-button"
            >
              Back to skill details
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // =====================================
  // QUESTIONS SCREEN
  // =====================================

  return (
    <main className="assessment-page">
      <div className="assessment-container">
        <Link
          to={`/skills/${skillId}`}
          className="assessment-back-link"
        >
          ← Back to skill
        </Link>

        <header className="assessment-page-header">
          <span className="assessment-eyebrow">SKILL ASSESSMENT</span>
          <h1>{assessment.title}</h1>
          <p>
            {assessment.description ||
              "Test your knowledge and measure your understanding of this skill."}
          </p>
        </header>

        <section className="assessment-overview">
          <div className="overview-icon">✦</div>
          <div className="overview-content">
            <h2>Ready to test your knowledge?</h2>
            <p>
              Answer all the questions below. Once you submit,
              you will receive your score and explanations for each answer.
            </p>

            <div className="assessment-info">
              <span>◷ {totalQuestions} Questions</span>
              <span>◉ Multiple Choice</span>
              <span>✓ Instant Results</span>
            </div>
          </div>
        </section>

        <section className="assessment-progress-section">
          <div className="question-top">
            <div>
              <strong>Your progress</strong>
              <span>{answeredCount} of {totalQuestions} answered</span>
            </div>
            <strong>{progress}%</strong>
          </div>

          <div
            className="progress-bar"
            role="progressbar"
            aria-label="Assessment completion"
            aria-valuenow={progress}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        {error && (
          <p className="assessment-error" role="alert">{error}</p>
        )}

        <section className="question-section">
          <div className="question-section-heading">
            <div>
              <h2>Assessment questions</h2>
              <p>Select one answer for each question.</p>
            </div>
            <span className="question-total">
              {totalQuestions} QUESTIONS
            </span>
          </div>

          {questions.map((question, index) => (
            <article
              className="question-card assessment-question"
              key={question.id}
            >
              <div className="question-card-heading">
                <span className="question-number">
                  QUESTION {String(index + 1).padStart(2, "0")}
                </span>
                <span className={`question-status ${
                  answers[question.id] !== undefined ? "answered" : ""
                }`}>
                  {answers[question.id] !== undefined
                    ? "Answered"
                    : "Not answered"}
                </span>
              </div>

              <h3>{question.question}</h3>

              <div className="answer-options">
                {question.options.map((option, optionIndex) => {
                  const selected = answers[question.id] === optionIndex;

                  return (
                    <button
                      type="button"
                      key={optionIndex}
                      className={`answer-option ${selected ? "selected" : ""}`}
                      aria-pressed={selected}
                      onClick={() => chooseAnswer(question.id, optionIndex)}
                    >
                      <span className="answer-letter">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      <span className="answer-text">{option}</span>
                      <span className="answer-check">
                        {selected ? "✓" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
            </article>
          ))}
        </section>

        <section className="assessment-submit-section">
          <div>
            <strong>
              {answeredCount === totalQuestions
                ? "You're ready to submit!"
                : `${totalQuestions - answeredCount} ${
                    totalQuestions - answeredCount === 1 ? "question" : "questions"
                  } remaining`}
            </strong>
            <p>
              {answeredCount === totalQuestions
                ? "Review your answers before submitting."
                : "Complete every question to submit your assessment."}
            </p>
          </div>

          <button
            type="button"
            className="assessment-primary-button"
            onClick={handleSubmit}
            disabled={
              submitting ||
              answeredCount !== totalQuestions ||
              totalQuestions === 0
            }
          >
            {submitting ? "Submitting..." : "Submit assessment →"}
          </button>
        </section>
      </div>
    </main>
  );
}

export default Assessment;
