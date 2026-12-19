import { useEffect, useMemo, useState } from "react";
import {
  fetchProjects, createProject, updateProject, deleteProject,
} from "../services/api";
import "./Projects.css";

const emptyProject = {
  title: "", description: "", technologies: "", status: "In Progress",
  githubUrl: "", liveUrl: "",
};

function Projects() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(emptyProject);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadProjects = async () => {
    try {
      setError("");
      const data = await fetchProjects();
      setProjects(Array.isArray(data) ? data : data.projects || []);
    } catch (err) {
      setError(err.message || "Unable to load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadProjects(); }, []);

  const visibleProjects = useMemo(() => projects.filter((project) => {
    const matchesFilter = filter === "All" || project.status === filter;
    const term = search.toLowerCase();
    return matchesFilter && [project.title, project.description, ...(project.technologies || [])]
      .join(" ").toLowerCase().includes(term);
  }), [projects, filter, search]);

  const startCreate = () => {
    setEditingId(null);
    setForm(emptyProject);
    setShowForm(true);
    setMessage("");
  };

  const startEdit = (project) => {
    setEditingId(project._id);
    setForm({
      title: project.title || "",
      description: project.description || "",
      technologies: (project.technologies || []).join(", "),
      status: project.status || "In Progress",
      githubUrl: project.githubUrl || "",
      liveUrl: project.liveUrl || "",
    });
    setShowForm(true);
    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!form.title.trim()) return setError("Please enter a project title.");
    const payload = {
      ...form,
      title: form.title.trim(),
      technologies: form.technologies.split(",").map((item) => item.trim()).filter(Boolean),
    };
    try {
      setSaving(true);
      if (editingId) {
        const updated = await updateProject(editingId, payload);
        setProjects((current) => current.map((item) => item._id === editingId ? updated : item));
        setMessage("Project updated successfully.");
      } else {
        const created = await createProject(payload);
        setProjects((current) => [created, ...current]);
        setMessage("Project created successfully.");
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyProject);
    } catch (err) {
      setError(err.message || "Unable to save project.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    setError("");
    setMessage("");
    try {
      await deleteProject(id);
      setProjects((current) => current.filter((project) => project._id !== id));
      setMessage("Project deleted successfully.");
    } catch (err) {
      setError(err.message || "Unable to delete project.");
    }
  };

  const completed = projects.filter((item) => item.status === "Completed").length;
  const inProgress = projects.filter((item) => item.status === "In Progress").length;

  return (
    <main className="projects-page">
      <header className="projects-header">
        <div><h1>My Projects</h1><p>Build, track, and showcase projects to strengthen your skills.</p></div>
        <button className="add-project-button" onClick={startCreate}>+ Add Project</button>
      </header>

      {message && <p className="project-message success" role="status">{message}</p>}
      {error && <p className="project-message error" role="alert">{error}</p>}

      <section className="project-stats">
        <div className="stat-card"><div className="stat-icon">📁</div><div><p>Total Projects</p><h2>{projects.length}</h2></div></div>
        <div className="stat-card"><div className="stat-icon">✓</div><div><p>Completed</p><h2>{completed}</h2></div></div>
        <div className="stat-card"><div className="stat-icon">◷</div><div><p>In Progress</p><h2>{inProgress}</h2></div></div>
      </section>

      {showForm && (
        <form className="project-form" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit Project" : "Add a Project"}</h2>
          <label>Project title *
            <input value={form.title} maxLength="100" required onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Portfolio Website" />
          </label>
          <label>Description
            <textarea value={form.description} maxLength="2000" rows="4" onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What did you build?" />
          </label>
          <label>Technologies (comma separated)
            <input value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} placeholder="React, Node.js, MongoDB" />
          </label>
          <label>Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option>Planned</option><option>In Progress</option><option>Completed</option>
            </select>
          </label>
          <label>GitHub URL
            <input type="url" value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} placeholder="https://github.com/..." />
          </label>
          <label>Live Demo URL
            <input type="url" value={form.liveUrl} onChange={(e) => setForm({ ...form, liveUrl: e.target.value })} placeholder="https://..." />
          </label>
          <div className="project-form-actions">
            <button type="button" className="project-cancel" onClick={() => { setShowForm(false); setError(""); }}>Cancel</button>
            <button type="submit" disabled={saving}>{saving ? "Saving..." : editingId ? "Save Changes" : "Create Project"}</button>
          </div>
        </form>
      )}

      <section className="project-toolbar">
        <div className="filter-buttons">
          {["All", "Planned", "In Progress", "Completed"].map((item) => (
            <button key={item} className={`filter-button ${filter === item ? "active" : ""}`} onClick={() => setFilter(item)}>{item === "All" ? "All Projects" : item}</button>
          ))}
        </div>
        <input className="project-search-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search projects..." />
      </section>

      {loading ? <p className="project-empty">Loading projects...</p> : visibleProjects.length === 0 ? (
        <div className="project-empty">{projects.length ? "No projects match your search." : "You haven't added any projects yet. Start by adding your first project."}</div>
      ) : (
        <section className="project-grid">
          {visibleProjects.map((project) => (
            <article className="project-card" key={project._id}>
              <div className="project-card-top"><span className={`project-status ${project.status.toLowerCase().replace(" ", "-")}`}>{project.status}</span><span className="project-date">{new Date(project.createdAt).toLocaleDateString()}</span></div>
              <h2>{project.title}</h2>
              <p className="project-description">{project.description || "No description provided."}</p>
              <div className="project-tags">{(project.technologies || []).map((technology) => <span key={technology}>{technology}</span>)}</div>
              <div className="project-links">
                {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer">GitHub ↗</a>}
                {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Live Demo ↗</a>}
              </div>
              <div className="project-card-actions"><button onClick={() => startEdit(project)}>Edit</button><button className="delete" onClick={() => handleDelete(project._id)}>Delete</button></div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default Projects;
