
import { useState } from "react";
import "./Profile.css";

function Profile() {
  const [isEditing, setIsEditing] = useState(false);

  const [profile, setProfile] = useState({
    name: "Ana",
    role: "Frontend Developer",
    email: "ana@example.com",
    location: "Addis Ababa, Ethiopia",
    bio: "Passionate frontend developer focused on building modern and user-friendly web applications.",
    goal: "Become a Full-Stack Developer",
    joined: "September 2026",
  });

  const [formData, setFormData] = useState(profile);

  const skills = [
    { name: "HTML", level: 90 },
    { name: "CSS", level: 85 },
    { name: "JavaScript", level: 70 },
    { name: "React", level: 70 },
    { name: "Git", level: 60 },
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    setProfile(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
  };

  return (
    <div className="profile-page">
      {/* Page Header */}
      <div className="profile-page-header">
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal information and learning journey.</p>
        </div>

        {!isEditing && (
          <button
            className="profile-edit-btn"
            onClick={() => setIsEditing(true)}
          >
            ✎ Edit Profile
          </button>
        )}
      </div>

      {/* Profile Overview */}
      <div className="profile-overview">
        <div className="profile-avatar">
          {profile.name.charAt(0).toUpperCase()}
        </div>

        <div className="profile-overview-info">
          <h2>{profile.name}</h2>
          <p>{profile.role}</p>
          <span className="profile-status">
            ● Active Learner
          </span>
        </div>

        <div className="profile-member">
          <span>Member Since</span>
          <strong>{profile.joined}</strong>
        </div>
      </div>

      {/* Main Content */}
      <div className="profile-content">

        {/* Left Column */}
        <div className="profile-left">

          {/* Personal Information */}
          <section className="profile-card">
            <div className="profile-card-header">
              <h3>Personal Information</h3>
              <span>👤</span>
            </div>

            {isEditing ? (
              <form onSubmit={handleSave} className="profile-form">
                <div className="profile-form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="profile-form-group">
                  <label>Professional Role</label>
                  <input
                    type="text"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="profile-form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="profile-form-group">
                  <label>Location</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                  />
                </div>

                <div className="profile-form-group">
                  <label>About Me</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows="3"
                  />
                </div>

                <div className="profile-form-group">
                  <label>Career Goal</label>
                  <input
                    type="text"
                    name="goal"
                    value={formData.goal}
                    onChange={handleChange}
                  />
                </div>

                <div className="profile-form-actions">
                  <button type="button" onClick={handleCancel}>
                    Cancel
                  </button>
                  <button type="submit" className="save-profile-btn">
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-info-list">
                <div className="profile-info-item">
                  <span>Email Address</span>
                  <strong>{profile.email}</strong>
                </div>

                <div className="profile-info-item">
                  <span>Location</span>
                  <strong>{profile.location}</strong>
                </div>

                <div className="profile-info-item">
                  <span>About Me</span>
                  <p>{profile.bio}</p>
                </div>
              </div>
            )}
          </section>

          {/* Career Goals */}
          <section className="profile-card">
            <div className="profile-card-header">
              <h3>Learning Goals</h3>
              <span>🎯</span>
            </div>

            <div className="profile-goal">
              <div className="goal-icon">🚀</div>
              <div>
                <span>Career Objective</span>
                <h4>{profile.goal}</h4>
                <p>Keep learning and improving your skills.</p>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="profile-right">

          {/* Skills Summary */}
          <section className="profile-card">
            <div className="profile-card-header">
              <h3>My Skills</h3>
              <span>⚡</span>
            </div>

            <p className="profile-section-description">
              Your current skill development progress.
            </p>

            <div className="profile-skills-list">
              {skills.map((skill) => (
                <div className="profile-skill" key={skill.name}>
                  <div className="profile-skill-info">
                    <strong>{skill.name}</strong>
                    <span>{skill.level}%</span>
                  </div>

                  <div className="profile-progress-bg">
                    <div
                      className="profile-progress-fill"
                      style={{ width: `${skill.level}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <a href="/skills" className="profile-view-link">
              View All Skills →
            </a>
          </section>

          {/* Learning Statistics */}
          <section className="profile-card">
            <div className="profile-card-header">
              <h3>Learning Statistics</h3>
              <span>📊</span>
            </div>

            <div className="profile-stats-grid">
              <div className="profile-stat">
                <h2>72%</h2>
                <p>Overall Progress</p>
              </div>

              <div className="profile-stat">
                <h2>08</h2>
                <p>Skills Tracked</p>
              </div>

              <div className="profile-stat">
                <h2>03</h2>
                <p>Projects</p>
              </div>

              <div className="profile-stat">
                <h2>05</h2>
                <p>Assessments</p>
              </div>
            </div>
          </section>

          {/* Account Information */}
          <section className="profile-card">
            <div className="profile-card-header">
              <h3>Account Information</h3>
              <span>⚙️</span>
            </div>

            <div className="profile-info-item">
              <span>Account Status</span>
              <strong className="profile-account-status">
                Active
              </strong>
            </div>

            <div className="profile-info-item">
              <span>Account Type</span>
              <strong>Free Account</strong>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Profile;
