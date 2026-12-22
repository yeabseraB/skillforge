
import { useEffect, useState } from "react";
import {
  fetchSkills,
  createSkill,
  deleteSkill
} from "../services/api";
import Skillcard from "../components/Skillcard";
import "./Skills.css";

const emptyForm = {
  name: "",
  category: "",
  level: "Beginner",
  progress: 0
};

const clampPercent = (value) =>
  Math.max(0, Math.min(100, Number(value) || 0));

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Fetch skills when the page loads.
  useEffect(() => {
    let active = true;

    const loadSkills = async () => {
      try {
        const data = await fetchSkills();

        const list = Array.isArray(data)
          ? data
          : data.skills || [];

        if (active) {
          setSkills(list);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Failed to load skills.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadSkills();

    return () => {
      active = false;
    };
  }, []);

  // Update form values.
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Add a new skill.
  const handleAdd = async (e) => {
    e.preventDefault();

    setFormError("");

    if (!form.name.trim()) {
      setFormError("Please enter a skill name.");
      return;
    }

    try {
      setSaving(true);

      const created = await createSkill({
        ...form,
        name: form.name.trim(),
        category: form.category.trim(),
        progress: clampPercent(form.progress)
      });

      setSkills((previous) => [created, ...previous]);
      setForm(emptyForm);

    } catch (err) {
      setFormError(err.message || "Could not add skill.");
    } finally {
      setSaving(false);
    }
  };

  // Delete a skill.
  const handleDelete = async (skill) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${skill.name}"?`
    );

    if (!confirmed) return;

    setFormError("");

    try {
      await deleteSkill(skill._id);

      setSkills((previous) =>
        previous.filter((item) => item._id !== skill._id)
      );

    } catch (err) {
      setFormError(err.message || "Could not delete skill.");
    }
  };

  // Loading state.
  if (loading) {
    return (
      <main className="skills-page">
        <div className="skills-content">
          <p className="skills-status" role="status">
            Loading your skills...
          </p>
        </div>
      </main>
    );
  }

  // Page error state.
  if (error) {
    return (
      <main className="skills-page">
        <div className="skills-content">
          <p className="skills-status error" role="alert">
            Error: {error}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="skills-page">
      <div className="skills-content">

        {/* Page heading */}
        <header className="skills-header">
          <div>
            <span className="section-eyebrow">
              YOUR DEVELOPMENT
            </span>

            <h1>My Skills</h1>

            <p>
              Track your abilities, measure your progress,
              and identify opportunities to improve.
            </p>
          </div>

          <p className="skills-count">
            {skills.length}{" "}
            {skills.length === 1 ? "skill" : "skills"} tracked
          </p>
        </header>

        <div className="skills-layout">

          {/* Add skill form */}
          <form className="skill-form" onSubmit={handleAdd}>
            <div className="skill-form-heading">
              <span className="skill-form-icon">+</span>

              <div>
                <h2>Add a skill</h2>
                <p>Expand your learning journey.</p>
              </div>
            </div>

            <div className="skill-field">
              <label htmlFor="skill-name">
                Skill name
              </label>

              <input
                id="skill-name"
                type="text"
                name="name"
                placeholder="e.g. React"
                value={form.name}
                onChange={handleChange}
                maxLength={80}
                required
              />
            </div>

            <div className="skill-field">
              <label htmlFor="skill-category">
                Category
              </label>

              <input
                id="skill-category"
                type="text"
                name="category"
                placeholder="e.g. Frontend Development"
                value={form.category}
                onChange={handleChange}
                maxLength={60}
              />
            </div>

            <div className="skill-field">
              <label htmlFor="skill-level">
                Current level
              </label>

              <select
                id="skill-level"
                name="level"
                value={form.level}
                onChange={handleChange}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="skill-field">
              <div className="skill-field-row">
                <label htmlFor="skill-progress">
                  Current progress
                </label>

                <output htmlFor="skill-progress">
                  {clampPercent(form.progress)}%
                </output>
              </div>

              <input
                id="skill-progress"
                type="range"
                name="progress"
                min="0"
                max="100"
                step="5"
                value={form.progress}
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              className="skill-submit"
              disabled={saving}
            >
              {saving ? "Adding skill..." : "Add skill"}
              {!saving && <span>→</span>}
            </button>

            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}
          </form>

          {/* Skills list */}
          <section
            className="skills-list-section"
            aria-label="Your skills"
          >
            <div className="skills-list-heading">
              <div>
                <h2>Your skill collection</h2>
                <p>
                  Your current skills and learning progress.
                </p>
              </div>
            </div>

            {skills.length === 0 ? (
              <div className="skills-empty">
                <div className="skills-empty-icon">✦</div>

                <h3>No skills added yet</h3>

                <p>
                  Start building your learning profile by
                  adding your first skill.
                </p>
              </div>
            ) : (
              <div className="skill-grid">
                {skills.map((skill) => (
                  <Skillcard
                    key={skill._id}
                    skill={skill}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </section>

        </div>
      </div>
    </main>
  );
};

export default Skills;
