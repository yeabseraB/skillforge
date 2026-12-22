import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchDashboard } from "../services/api";
import "./Dashboard.css";

const clampPercent = (value) =>
  Math.max(0, Math.min(100, Number(value) || 0));

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetchDashboard()
      .then((data) => {
        if (active) setDashboard(data);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Could not load dashboard");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <main className="dashboard">
        <section className="dashboard-content">
          <div className="dashboard-state">
            <div className="dashboard-spinner" />
            <p role="status">Preparing your learning dashboard...</p>
          </div>
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="dashboard">
        <section className="dashboard-content">
          <div className="dashboard-alert" role="alert">
            <div>
              <strong>We couldn't load your dashboard</strong>
              <p>{error}</p>
            </div>
            <button onClick={() => window.location.reload()}>
              Try again
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (!dashboard) return null;

  const {
    user,
    summary,
    skills = [],
    projects = [],
    skillGaps = [],
    nextFocus,
  } = dashboard;

  const overallProgress = clampPercent(summary.overallProgress);

  return (
    <main className="dashboard">
      <section className="dashboard-content">

        {/* Welcome banner */}
        <section className="welcome-section">
          <div className="welcome-copy">
            <span className="welcome-eyebrow">
              YOUR LEARNING SPACE
            </span>

            <h1>
              Welcome back, {user.name}!
              <span className="welcome-wave"> 👋</span>
            </h1>

            <p>
              {user.role
                ? `${user.role} · Keep learning, building, and growing.`
                : "Keep learning, building, and growing your skills with SkillForge."}
            </p>

            <Link to="/skills" className="welcome-button">
              Explore my skills <span>→</span>
            </Link>
          </div>

          <div className="welcome-decoration" aria-hidden="true">
            <div className="decoration-circle circle-one" />
            <div className="decoration-circle circle-two" />
            <div className="decoration-code">&lt;/&gt;</div>
            <div className="decoration-spark">✦</div>
          </div>
        </section>

        {/* Summary cards */}
        <section className="summary-cards">

          <article className="summary-card overall-card">
            <div className="summary-card-top">
              <div className="summary-icon purple-icon">↗</div>
              <span className="summary-label">OVERALL PROGRESS</span>
            </div>

            <div className="summary-main-value">
              {overallProgress}%
            </div>

            <div
              className="progress-bar"
              role="progressbar"
              aria-label="Overall learning progress"
              aria-valuenow={overallProgress}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <div
                className="progress-fill"
                style={{ width: `${overallProgress}%` }}
              />
            </div>

            <p>{summary.skillsCount} tracked skills</p>

            <Link to="/skills" className="card-link">
              View skills <span>→</span>
            </Link>
          </article>

          <article className="summary-card gaps-card">
            <div className="summary-card-top">
              <div className="summary-icon orange-icon">◎</div>
              <span className="summary-label">SKILL GAPS</span>
            </div>

            {skillGaps.length ? (
              <>
                <div className="gap-list">
                  {skillGaps.map((skill) => (
                    <div className="gap-item" key={String(skill.id)}>
                      <span>{skill.name}</span>
                      <strong>{skill.progress}%</strong>
                    </div>
                  ))}
                </div>
                <p className="summary-note">
                  Skills that need more attention
                </p>
              </>
            ) : (
              <div className="gap-empty">
                <strong>{skills.length ? "Great progress!" : "Start learning"}</strong>
                <p>
                  {skills.length
                    ? "All tracked skills are at least 70%."
                    : "Add skills to discover your learning gaps."}
                </p>
              </div>
            )}

            <Link to="/skills" className="card-link">
              Manage skills <span>→</span>
            </Link>
          </article>

          <article className="summary-card focus-card">
            <div className="summary-card-top">
              <div className="summary-icon green-icon">✦</div>
              <span className="summary-label">NEXT FOCUS</span>
            </div>

            {nextFocus ? (
              <>
                <h3>{nextFocus.name}</h3>
                <div className="focus-progress">
                  <span>{clampPercent(nextFocus.progress)}% complete</span>
                  <span>{clampPercent(nextFocus.gap)}% remaining</span>
                </div>
                <div className="focus-track">
                  <span
                    style={{
                      width: `${clampPercent(nextFocus.progress)}%`,
                    }}
                  />
                </div>
              </>
            ) : (
              <div className="gap-empty">
                <strong>Keep building</strong>
                <p>
                  {skills.length
                    ? "Continue developing your tracked skills."
                    : "Add your first skill to get a recommendation."}
                </p>
              </div>
            )}

            <Link to="/assessment" className="card-link">
              Take assessment <span>→</span>
            </Link>
          </article>

        </section>

        {/* Skills */}
        <section className="dashboard-data-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-eyebrow">YOUR DEVELOPMENT</span>
              <h2>Your Skills</h2>
              <p>Track your progress and see how far you've come.</p>
            </div>

            <Link to="/skills" className="section-action">
              View all skills <span>→</span>
            </Link>
          </div>

          {skills.length ? (
            <div className="dashboard-skill-list">
              {skills.map((skill) => {
                const progress = clampPercent(skill.progress);

                return (
                  <article
                    className="dashboard-skill"
                    key={String(skill._id)}
                  >
                    <div className="skill-info">
                      <div className="skill-symbol">
                        {skill.name?.charAt(0).toUpperCase() || "S"}
                      </div>

                      <div className="skill-name-group">
                        <strong>{skill.name}</strong>
                        <span>{skill.level || "Not specified"}</span>
                      </div>
                    </div>

                    <div className="skill-progress-area">
                      <div className="skill-progress-track">
                        <span style={{ width: `${progress}%` }} />
                      </div>
                    </div>

                    <strong className="skill-percentage">
                      {progress}%
                    </strong>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="dashboard-empty">
              <div className="empty-symbol">✦</div>
              <h3>Your learning journey starts here</h3>
              <p>Add your first skill to begin tracking your progress.</p>
              <Link to="/skills" className="empty-action">
                Add your first skill <span>→</span>
              </Link>
            </div>
          )}
        </section>

        {/* Projects */}
        <section className="dashboard-data-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-eyebrow">WHAT YOU'RE BUILDING</span>
              <h2>Recent Projects</h2>
              <p>Your practical work and development journey.</p>
            </div>

            <Link to="/projects" className="section-action">
              View all projects <span>→</span>
            </Link>
          </div>

          {projects.length ? (
            <div className="project-grid">
              {projects.map((project) => (
                <article
                  className="project-card"
                  key={String(project._id)}
                >
                  <div className="project-card-top">
                    <div className="project-symbol">
                      {project.title?.charAt(0).toUpperCase() || "P"}
                    </div>

                    <span className="dashboard-project-status">
                      {project.status || "In Progress"}
                    </span>
                  </div>

                  <h3>{project.title}</h3>

                  <p className="project-description">
                    {project.description || "No description added yet."}
                  </p>

                  <div className="project-technologies">
                    {(project.technologies || []).map((technology) => (
                      <span key={technology}>{technology}</span>
                    ))}
                  </div>

                  <Link to="/projects" className="card-link">
                    View project <span>→</span>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="dashboard-empty">
              <div className="empty-symbol">⌘</div>
              <h3>No projects yet</h3>
              <p>Your projects will appear here once you add them.</p>
              <Link to="/projects" className="empty-action">
                Create a project <span>→</span>
              </Link>
            </div>
          )}
        </section>

      </section>
    </main>
  );
};

export default Dashboard;
