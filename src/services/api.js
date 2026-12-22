// Use the same host the page is served from, so localhost vs 127.0.0.1 never mismatch.
// Override with VITE_API_URL in a .env file at the project root if needed.
const API_URL =
    import.meta.env.VITE_API_URL ||
    `http://${window.location.hostname}:5000/api`;

// Reusable function for API requests
async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...options.headers
            }
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            // Expired/missing token on a protected call: clear it and go to login.
            // (Login/register 401s are just "wrong password" and stay on the form.)
            if (response.status === 401 && !endpoint.startsWith("/auth/")) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                if (window.location.pathname !== "/login") {
                    window.location.assign("/login");
                }
            }
            throw new Error(data.message || `Request failed: ${response.status}`);
        }

        return data;

    } catch (error) {
        console.error(`API error at ${endpoint}:`, error);
        // fetch() throws a TypeError only when the request never completed
        // (server down, wrong URL/port, or blocked by CORS).
        if (error instanceof TypeError) {
            throw new Error(
                `Cannot reach the SkillForge API at ${API_URL}. ` +
                `Check that the backend is running and CORS allows your frontend origin.`
            );
        }
        throw error;
    }
}

// AUTH
export async function registerUser(userData) {
    return apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(userData)
    });
}

export async function loginUser(userData) {
    const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(userData)
    });

    if (data.token) {
        localStorage.setItem("token", data.token);
    }

    return data;
}

// SKILLS
export const fetchSkills = () => apiRequest("/skills");

export const createSkill = (skillData) =>
    apiRequest("/skills", {
        method: "POST",
        body: JSON.stringify(skillData)
    });

export const fetchSkillById = (id) => apiRequest(`/skills/${id}`);

export const updateSkill = (id, skillData) =>
    apiRequest(`/skills/${id}`, {
        method: "PUT",
        body: JSON.stringify(skillData)
    });

export const deleteSkill = (id) =>
    apiRequest(`/skills/${id}`, { method: "DELETE" });

// PROJECTS
export const fetchProjects = () => apiRequest("/projects");

export const fetchProjectById = (id) => apiRequest(`/projects/${id}`);

export const createProject = (projectData) =>
    apiRequest("/projects", {
        method: "POST",
        body: JSON.stringify(projectData)
    });

export const updateProject = (id, projectData) =>
    apiRequest(`/projects/${id}`, {
        method: "PUT",
        body: JSON.stringify(projectData)
    });

export const deleteProject = (id) =>
    apiRequest(`/projects/${id}`, { method: "DELETE" });

// PROFILE
export const fetchProfile = () => apiRequest("/profile");

export const updateProfile = (profileData) =>
    apiRequest("/profile", {
        method: "PUT",
        body: JSON.stringify(profileData)
    });

// DASHBOARD
export const fetchDashboard = () => apiRequest("/dashboard");


// ASSESSMENT
export const fetchAssessment = (skillId) =>
    apiRequest(`/assessment/${skillId}`);

export const submitAssessment = (skillId, answers) =>
    apiRequest(`/assessment/${skillId}/submit`, {
        method: "POST",
        body: JSON.stringify({ answers })
    });
