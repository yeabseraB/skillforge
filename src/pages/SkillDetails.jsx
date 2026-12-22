import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchSkillById, updateSkill } from "../services/api";
import "./SkillDetails.css";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

const clampPercent = (value) => Math.max(0, Math.min(100, Number(value) || 0));

function formatDate(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

// Suggested steps. Each one is "done" once progress passes its threshold,
// the first unfinished step is "in progress", the rest have not started.
function buildRoadmap(name, progress) {
  const steps = [
    { title: `Learn the ${name} fundamentals`, text: "Understand the core concepts and vocabulary.", at: 25 },
    { title: `Build a small project with ${name}`, text: "Apply what you have learned to something real.", at: 50 },
    { title: `Go deeper into ${name}`, text: "Work on advanced topics and the parts you find hardest.", at: 75 },
    { title: `Explain ${name} to someone else`, text: "Write notes or teach it to lock in what you know.", at: 100 },
  ];
  const firstOpen = steps.findIndex((step) => progress < step.at);
  return steps.map((step, index) => ({
    ...step,
    status: progress >= step.at ? "done" : index === firstOpen ? "in-progress" : "not-started",
  }));
}

const STATUS_LABEL = { done: "Done", "in-progress": "In Progress", "not-started": "Not Started" };

const SkillDetails = () => {
  const { id } = useParams();
  const [skill, setSkill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({ level: "Beginner", progress: 0 });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    fetchSkillById(id)
      .then((data) => {
        if (!active) return;
        setSkill(data);
        setForm({ level: data.level || "Beginner", progress: clampPercent(data.progress) });
      })
      .catch((err) => { if (active) setError(err.message || "Could not load this skill"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return (
      <main className="skill-details-page">
        <section className="skill-details-content">
          <p className="details-status" role="status">Loading skill…</p>
        </section>
      </main>
    );
  }

  if (error || !skill) {
    return (
      <main className="skill-details-page">
        <section className="skill-details-content">
          <Link to="/skills" className="back-link">← Back to Skills</Link>
          <p className="details-status error" role="alert">{error || "Skill not found"}</p>
        </section>
      </main>
    );
  }

  const progress = clampPercent(skill.progress);
  const level = skill.level || "Beginner";
  const changed = form.level !== level || Number(form.progress) !== progress;

  const handleSave = async (event) => {
    event.preventDefault();
    setSaveError("");
    setSaved(false);
    try {
      setSaving(true);
      const updated = await updateSkill(id, {
        level: form.level,
        progress: Number(form.progress),
      });
      setSkill(updated);
      setSaved(true);
    } catch (err) {
      setSaveError(err.message || "Could not save changes");
    } finally {
      setSaving(false);
    }
  };

  const roadmap = buildRoadmap(skill.name, progress);

  return (
    <main className="skill-details-page">
      <section className="skill-details-content">
        <Link to="/skills" className="back-link">← Back to Skills</Link>

        <section className="skill-details-header">
          <div>
            <span className="skill-category">{skill.category || "General"}</span>
            <h1>{skill.name}</h1>
            <p>
              {skill.description ||
                `Your current ${skill.name} level and the steps that will move you forward.`}
            </p>
          </div>

          <div className="skill-score">
            <strong>{progress}%</strong>
            <span>{level}</span>
          </div>
        </section>

        <section className="details-card">
  <h2>Test your {skill.name} knowledge</h2>
  <p>Take a five-question assessment to evaluate your understanding.</p>

  <Link
    to={`/assessment/${skill._id}`}
    className="details-save"
  >
    Take Assessment
  </Link>
</section>

        <section className="details-card">
          <div className="card-heading">
            <h2>Overall Progress</h2>
            <span>{progress}%</span>
          </div>

          <div
            className="details-progress"
            role="progressbar"
            aria-label={`${skill.name} progress`}
            aria-valuenow={progress}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div className="details-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </section>

        <section className="details-grid">
          <article className="details-card">
            <h2>Update progress</h2>
            <form className="details-edit" onSubmit={handleSave}>
              <div className="details-field">
                <label htmlFor="detail-level">Level</label>
                <select
                  id="detail-level"
                  value={form.level}
                  onChange={(e) => { setForm({ ...form, level: e.target.value }); setSaved(false); }}
                >
                  {LEVELS.map((option) => <option key={option}>{option}</option>)}
                </select>
              </div>

              <div className="details-field">
                <div className="details-field-row">
                  <label htmlFor="detail-progress">Progress</label>
                  <output htmlFor="detail-progress">{clampPercent(form.progress)}%</output>
                </div>
                <input
                  id="detail-progress"
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={form.progress}
                  onChange={(e) => { setForm({ ...form, progress: e.target.value }); setSaved(false); }}
                />
              </div>

              <button type="submit" className="details-save" disabled={saving || !changed}>
                {saving ? "Saving…" : "Save changes"}
              </button>

              {saveError && <p className="details-feedback error" role="alert">{saveError}</p>}
              {saved && !saveError && <p className="details-feedback success" role="status">Progress saved.</p>}
            </form>
          </article>

          <article className="details-card">
            <h2>About this skill</h2>
            <dl className="details-facts">
              <div><dt>Category</dt><dd>{skill.category || "General"}</dd></div>
              <div><dt>Level</dt><dd>{level}</dd></div>
              <div><dt>Added</dt><dd>{formatDate(skill.createdAt)}</dd></div>
              <div><dt>Last updated</dt><dd>{formatDate(skill.updatedAt)}</dd></div>
            </dl>
          </article>
        </section>

        <section className="roadmap-section">
          <div className="section-heading">
            <h2>Learning Roadmap</h2>
            <p>Suggested steps for {skill.name}, based on your current progress.</p>
          </div>

          {roadmap.map((step, index) => (
            <article className="roadmap-item" key={step.title}>
              <div className="roadmap-number">{step.status === "done" ? "✓" : index + 1}</div>

              <div className="roadmap-info">
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>

              <span className={`roadmap-status ${step.status}`}>{STATUS_LABEL[step.status]}</span>
            </article>
          ))}
        </section>
      </section>
    </main>
  );
};

export default SkillDetails;