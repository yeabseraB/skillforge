
const API_URL = "http://localhost:5000/api";

// Reusable function for API requests
async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}

// REGISTER
export async function registerUser(userData) {
    return apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(userData)
    });
}

// LOGIN
export async function loginUser(userData) {
    return apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(userData)
    });
}

// GET ALL SKILLS
export async function fetchSkills() {
    return apiRequest("/skills");
}

// ADD SKILL
export async function createSkill(skillData) {
    return apiRequest("/skills", {
        method: "POST",
        body: JSON.stringify(skillData)
    });
}

// GET ONE SKILL
export async function fetchSkillById(id) {
    return apiRequest(`/skills/${id}`);
}

// UPDATE SKILL
export async function updateSkill(id, skillData) {
    return apiRequest(`/skills/${id}`, {
        method: "PUT",
        body: JSON.stringify(skillData)
    });
}

// DELETE SKILL
export async function deleteSkill(id) {
    return apiRequest(`/skills/${id}`, {
        method: "DELETE"
    });
}
