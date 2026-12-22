
import React from "react";
import { Link } from "react-router-dom";

const clampPercent = (value) =>
  Math.max(0, Math.min(100, Number(value) || 0));

const Skillcard = ({ skill, onDelete }) => {
  const progress = clampPercent(skill.progress);
  const level = skill.level || "Beginner";

  return (
    <article className="skill-card">
      <div className="skill-card-top">
        <div className="skill-card-identity">
          <div className="skill-card-icon">
            {skill.name?.charAt(0).toUpperCase() || "S"}
          </div>

          <div className="skill-card-heading">
            <h3>{skill.name}</h3>
            <span>{skill.category || "General"}</span>
          </div>
        </div>

        <span className={`level-badge level-${level.toLowerCase()}`}>
          {level}
        </span>
      </div>

      <div className="skill-card-progress-heading">
        <span>Learning progress</span>
        <strong>{progress}%</strong>
      </div>

      <div
        className="skill-progress"
        role="progressbar"
        aria-label={`${skill.name} progress`}
        aria-valuenow={progress}
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          className="skill-progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="skill-card-footer">
        <Link
          to={`/skills/${skill._id}`}
          className="skill-link"
          aria-label={`View details for ${skill.name}`}
        >
          View details <span>→</span>
        </Link>

        {onDelete && (
          <button
            type="button"
            className="skill-delete"
            onClick={() => onDelete(skill)}
            aria-label={`Delete ${skill.name}`}
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
};

export default Skillcard;
