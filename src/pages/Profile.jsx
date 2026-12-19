import { useEffect, useState } from "react";
import { fetchProfile, updateProfile } from "../services/api";
import "./profile.css";

const emptyProfile = { name: "", email: "", role: "", location: "", bio: "", goal: "", joined: null };

function Profile() {
  const [profile, setProfile] = useState(emptyProfile);
  const [formData, setFormData] = useState(emptyProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    fetchProfile()
      .then((data) => {
        if (active) {
          const normalized = { ...emptyProfile, ...data };
          setProfile(normalized);
          setFormData(normalized);
        }
      })
      .catch((err) => { if (active) setError(err.message || "Unable to load profile."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleChange = (event) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!formData.name.trim()) return setError("Full name is required.");
    if (formData.name.trim().length > 100) return setError("Name must be 100 characters or fewer.");
    if (formData.bio.length > 1000) return setError("Bio must be 1000 characters or fewer.");
    try {
      setSaving(true);
      const saved = await updateProfile({
        name: formData.name.trim(),
        role: formData.role.trim(),
        location: formData.location.trim(),
        bio: formData.bio.trim(),
        goal: formData.goal.trim(),
      });
      const normalized = { ...emptyProfile, ...saved };
      setProfile(normalized);
      setFormData(normalized);
      setIsEditing(false);
      setMessage("Profile updated successfully.");
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem("user", JSON.stringify({ ...storedUser, name: normalized.name, email: normalized.email }));
    } catch (err) {
      setError(err.message || "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
    setError("");
  };

  if (loading) return <main className="profile-page"><p>Loading your profile...</p></main>;

  return (
    <main className="profile-page">
      <header className="profile-page-header">
        <div><h1>My Profile</h1><p>Manage your personal information and learning journey.</p></div>
        {!isEditing && <button className="profile-edit-btn" onClick={() => { setIsEditing(true); setMessage(""); }}>✎ Edit Profile</button>}
      </header>

      {error && <p className="profile-feedback error" role="alert">{error}</p>}
      {message && <p className="profile-feedback success" role="status">{message}</p>}

      <section className="profile-overview">
        <div className="profile-avatar">{profile.name ? profile.name.charAt(0).toUpperCase() : "?"}</div>
        <div className="profile-overview-info"><h2>{profile.name || "Your name"}</h2><p>{profile.role || "Add your professional role"}</p><span className="profile-status">● Active Learner</span></div>
        <div className="profile-member"><span>Member Since</span><strong>{profile.joined ? new Date(profile.joined).toLocaleDateString(undefined, { month: "long", year: "numeric" }) : "—"}</strong></div>
      </section>

      <div className="profile-content">
        <div className="profile-left">
          <section className="profile-card">
            <div className="profile-card-header"><h3>Personal Information</h3><span>👤</span></div>
            {isEditing ? (
              <form onSubmit={handleSave} className="profile-form">
                <div className="profile-form-group"><label htmlFor="profile-name">Full Name *</label><input id="profile-name" name="name" value={formData.name} onChange={handleChange} maxLength="100" required /></div>
                <div className="profile-form-group"><label htmlFor="profile-role">Professional Role</label><input id="profile-role" name="role" value={formData.role} onChange={handleChange} maxLength="100" placeholder="e.g. Frontend Developer" /></div>
                <div className="profile-form-group"><label>Email Address</label><input type="email" value={profile.email} disabled /></div>
                <div className="profile-form-group"><label htmlFor="profile-location">Location</label><input id="profile-location" name="location" value={formData.location} onChange={handleChange} maxLength="120" /></div>
                <div className="profile-form-group"><label htmlFor="profile-bio">About Me</label><textarea id="profile-bio" name="bio" value={formData.bio} onChange={handleChange} maxLength="1000" rows="4" /></div>
                <div className="profile-form-group"><label htmlFor="profile-goal">Career Goal</label><input id="profile-goal" name="goal" value={formData.goal} onChange={handleChange} maxLength="200" /></div>
                <div className="profile-form-actions"><button type="button" onClick={handleCancel}>Cancel</button><button type="submit" className="save-profile-btn" disabled={saving}>{saving ? "Saving..." : "Save Changes"}</button></div>
              </form>
            ) : (
              <div className="profile-info-list">
                <div className="profile-info-item"><span>Email Address</span><strong>{profile.email || "—"}</strong></div>
                <div className="profile-info-item"><span>Location</span><strong>{profile.location || "Not provided"}</strong></div>
                <div className="profile-info-item"><span>About Me</span><p>{profile.bio || "You haven't added a bio yet."}</p></div>
              </div>
            )}
          </section>

          <section className="profile-card">
            <div className="profile-card-header"><h3>Learning Goals</h3><span>🎯</span></div>
            <div className="profile-goal"><div className="goal-icon">🚀</div><div><span>Career Objective</span><h4>{profile.goal || "Add your career goal"}</h4><p>Keep learning and improving your skills.</p></div></div>
          </section>
        </div>

        <div className="profile-right">
          <section className="profile-card">
            <div className="profile-card-header"><h3>Account Information</h3><span>⚙️</span></div>
            <div className="profile-info-item"><span>Account Status</span><strong className="profile-account-status">Active</strong></div>
            <div className="profile-info-item"><span>Account Email</span><strong>{profile.email || "—"}</strong></div>
            <div className="profile-info-item"><span>Member Since</span><strong>{profile.joined ? new Date(profile.joined).toLocaleDateString() : "—"}</strong></div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default Profile;
