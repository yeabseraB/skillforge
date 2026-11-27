import React from "react";
import "./Assessment.css";

const questions = [
  {
    id: 1,
    question: "What is React?",
    options: [
      "A JavaScript library",
      "A programming language",
      "A database",
      "A CSS framework"
    ]
  },
  {
    id: 2,
    question: "Which hook is used to manage state in React?",
    options: [
      "useEffect",
      "useState",
      "useRef",
      "useContext"
    ]
  },
  {
    id: 3,
    question: "What does JSX stand for?",
    options: [
      "JavaScript XML",
      "Java Syntax Extension",
      "JavaScript Extra",
      "JSON XML"
    ]
  }
];


function Assessment() {
    const [currentQuestion, setCurrentQuestion] = React.useState(0);

    const [answers, setAnswers] = React.useState({}) ;
  return (
    <div className="assessment-page">

      {/* Section 1: Page Header */}
      <div className="assessment-header">
        <div>
          <h1>Frontend Developer Assessment</h1>
          <p>
            Test your knowledge and evaluate your frontend
            development skills.
          </p>
        </div>
      </div>
      
      {/* Section 2: Assessment Overview */}
<div className="assessment-overview">

  <div className="overview-content">
    <h2>Frontend Developer Assessment</h2>

    <p>
      Evaluate your knowledge of frontend development
      and discover areas where you can improve.
    </p>

    <div className="assessment-info">
      <span>📝 20 Questions</span>
      <span>⏱ 45 Minutes</span>
      <span>📊 Multiple Choice</span>
    </div>

    <button className="start-assessment-btn">
      Start Assessment 
    </button>
  </div>

  <div className="overview-icon">
    <span>📋</span>
  </div>


  {/* Section 3: Assessment Instructions */}

<div className="assessment-instructions">

  <h2>Before You Begin</h2>

  <p className="instructions-description">
    Please read the following instructions before
    starting your assessment.
  </p>

  <div className="instructions-list">

    <div className="instruction-item">
      <span className="instruction-number">01</span>
      <div>
        <h4>Answer All Questions</h4>
        <p>
          Complete all 20 questions to receive your
          assessment results.
        </p>
      </div>
    </div>

    <div className="instruction-item">
      <span className="instruction-number">02</span>
      <div>
        <h4>Manage Your Time</h4>
        <p>
          You have 45 minutes to complete the assessment.
        </p>
      </div>
    </div>

    <div className="instruction-item">
      <span className="instruction-number">03</span>
      <div>
        <h4>Choose One Answer</h4>
        <p>
          Each question has multiple choices. Select
          the answer you believe is correct.
        </p>
      </div>
    </div>

    <div className="instruction-item">
      <span className="instruction-number">04</span>
      <div>
        <h4>Review Before Submitting</h4>
        <p>
          Review your answers before submitting your
          assessment.
        </p>
      </div>
    </div>
  </div>
</div>
</div>
       <div className="question-section">

  <div className="question-top"></div>
  <span>
    Question {currentQuestion + 1 } of {questions.length}
  </span>
  <span>
    {Math.round((currentQuestion + 1) / questions.length * 100)}% Complete
  </span>
  <div className="progress-bar">
  <div
    className="progress-fill"
    style={{
      width: `${((currentQuestion + 1) / questions.length) * 100}%`
    }}
  >
  </div>
</div>
<div className="answer-options">

  {questions[currentQuestion].options.map((option, index) => (
    <button
      key={index}
      className={`answer-option ${
        answers[currentQuestion] === option ? "selected" : ""
      }`}
      onClick={() =>
        setAnswers({
          ...answers,
          [currentQuestion]: option
        })
      }
    >
      <span>{String.fromCharCode(65 + index)}</span>
      {option}
    </button>
  ))}

</div>
</div>

<div className="results-section">

  <div className="results-card">

    <div className="results-icon">
      ✓
    </div>

    <h2>Assessment Completed!</h2>

    <p className="results-message">
      Great job! You have completed the Frontend Developer Assessment.
    </p>

    <div className="score-container">

      <div className="score-circle">
        <span>75%</span>
      </div>

      <div className="score-info">
        <h3>Your Score</h3>
        <p>15 out of 20 questions correct</p>
      </div>

    </div>

    <div className="performance-message">
      <h3>Good Performance!</h3>

      <p>
        You have a solid foundation in frontend development.
        Focus on improving your weaker areas to become more confident.
      </p>
    </div>

    <div className="result-actions">
      <button className="review-button">
        Review Answers
      </button>

      <button className="roadmap-button">
        View Learning Roadmap →
      </button>
    </div>

  </div>

</div>

</div>
  );
}

export default Assessment;