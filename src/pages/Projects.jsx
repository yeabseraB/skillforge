import React from "react";
import "./Projects.css";

function Projects() {
  return (
    <div className="projects-page">

      <div className="projects-header">
        <div>
          <h1>My Projects</h1>

          <p>
            Build, track, and showcase projects to strengthen your skills.
          </p>
        </div>

        <button className="add-project-button">
          + Add Project
        </button>
      </div>
       
       <div className="project-stats">

  <div className="stat-card">
    <div className="stat-icon">📁</div>

    <div>
      <p>Total Projects</p>
      <h2>6</h2>
    </div>
  </div>

  <div className="stat-card">
    <div className="stat-icon">✓</div>

    <div>
      <p>Completed</p>
      <h2>4</h2>
    </div>
  </div>

  <div className="stat-card">
    <div className="stat-icon">◷</div>

    <div>
      <p>In Progress</p>
      <h2>2</h2>
    </div>
  </div>
 <div className="project-filters">

  <div className="filter-buttons">
    <button className="filter-button active">
      All Projects
    </button>

    <button className="filter-button">
      React
    </button>

    <button className="filter-button">
      JavaScript
    </button>

    <button className="filter-button">
      Backend
    </button>
  </div>

  <div className="project-search">
    <input
      type="text"
      placeholder="Search projects..."
    />
  </div>

</div>
</div>
    </div>
  );
}

export default Projects;