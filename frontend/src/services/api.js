import axios from "axios";

const rawBaseUrl = (
  import.meta.env.VITE_BACKEND_URL || "https://mh56-portfolio-backend.vercel.app"
)
  .trim()
  .replace(/\/+$/, "");

// Normalize so callers always hit `<origin>/api/...` whether VITE_BACKEND_URL ends with `/api` or not
export const API_BASE_URL = rawBaseUrl.endsWith("/api")
  ? rawBaseUrl
  : `${rawBaseUrl}/api`;

export const API_ORIGIN = API_BASE_URL.replace(/\/api$/, "");

let authTokenGetter = null;

export function registerAuthTokenGetter(getter) {
  authTokenGetter = typeof getter === "function" ? getter : null;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 25000,
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  if (authTokenGetter) {
    try {
      const token = await authTokenGetter();
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Allow public requests or server-side 401 handling to proceed cleanly
    }
  }
  return config;
});

export function extractApiError(err, fallback = "Something went wrong. Please try again.") {
  if (!err) return fallback;

  const status = err.response?.status || err.statusCode;
  const serverMsg =
    err.response?.data?.error?.message ||
    err.response?.data?.message ||
    (typeof err.response?.data?.error === "string" ? err.response.data.error : null);

  if (serverMsg) return serverMsg;
  if (status === 401) return "Authentication required. Please sign in again.";
  if (status === 403) return "Access denied for this account or origin.";
  if (status === 429) return "Too many requests right now. Please wait a moment and retry.";
  if (status >= 500) return `Server error (${status}) from ${API_ORIGIN}. Please check backend logs.`;
  if (err.code === "ECONNABORTED") return `Request timed out while contacting ${API_ORIGIN}.`;
  if (err.message === "Network Error" || !err.response) {
    return `Unable to reach ${API_ORIGIN}. Confirm the backend server is running and CORS allows ${typeof window !== "undefined" ? window.location.origin : "this origin"}.`;
  }
  return err.message || fallback;
}

function unwrap(promise) {
  return promise.then((res) => {
    const payload = res.data;
    if (payload && typeof payload === "object" && "success" in payload) {
      if (!payload.success) {
        const error = new Error(payload.error?.message || "Request failed");
        error.statusCode = payload.error?.statusCode || res.status;
        throw error;
      }
      return {
        data: payload.data,
        meta: payload.meta ?? null,
      };
    }
    return { data: payload, meta: null };
  });
}

// Public API
export const publicApi = {
  getHealth: () => unwrap(api.get("/health")),
  getHome: () => unwrap(api.get("/portfolio/home")),
  getAbout: (params = {}) => unwrap(api.get("/portfolio/about", { params })),
  getProjects: (params = {}) => unwrap(api.get("/portfolio/projects", { params })),
  getProjectBySlug: (slug) => unwrap(api.get(`/portfolio/projects/${encodeURIComponent(slug)}`)),
  getCertificates: (params = {}) => unwrap(api.get("/portfolio/certificates", { params })),
  getCertificateById: (id) => unwrap(api.get(`/portfolio/certificates/${encodeURIComponent(id)}`)),
  getExperienceById: (id) => unwrap(api.get(`/portfolio/experience/${encodeURIComponent(id)}`)),
  getBlogs: (params = {}) => unwrap(api.get("/portfolio/blogs", { params })),
  getBlogBySlug: (slug) => unwrap(api.get(`/portfolio/blogs/${encodeURIComponent(slug)}`)),
  getActiveResume: () => unwrap(api.get("/resume")),
  submitContact: (payload) => unwrap(api.post("/contact", payload)),
};

// Admin / Owner API
export const adminApi = {
  getOverview: (params = {}) => unwrap(api.get("/admin/overview", { params })),
  getUploadSignature: (params = {}) => unwrap(api.get("/admin/upload-signature", { params })),

  listProjects: (params = {}) => unwrap(api.get("/admin/projects", { params })),
  createProject: (formData) => unwrap(api.post("/admin/projects", formData)),
  updateProject: (id, data) => unwrap(api.patch(`/admin/projects/${id}`, data)),

  listCertificates: (params = {}) => unwrap(api.get("/admin/certificates", { params })),
  createCertificate: (formData) => unwrap(api.post("/admin/certificates", formData)),
  updateCertificate: (id, data) => unwrap(api.patch(`/admin/certificates/${id}`, data)),

  listExperience: (params = {}) => unwrap(api.get("/admin/experience", { params })),
  createExperience: (formData) => unwrap(api.post("/admin/experience", formData)),
  updateExperience: (id, data) => unwrap(api.patch(`/admin/experience/${id}`, data)),

  listBlogs: (params = {}) => unwrap(api.get("/admin/blogs", { params })),
  createBlog: (formData) => unwrap(api.post("/admin/blogs", formData)),
  updateBlog: (id, data) => unwrap(api.patch(`/admin/blogs/${id}`, data)),

  listResumes: (params = {}) => unwrap(api.get("/admin/resumes", { params })),
  createResume: (formData) => unwrap(api.post("/admin/resumes", formData)),
  updateResume: (id, data) => unwrap(api.patch(`/admin/resumes/${id}`, data)),

  deleteContent: (type, id) => unwrap(api.delete(`/admin/${type}/${id}`)),
};

export const ownerApi = {
  getSetting: () => unwrap(api.get("/admin/setting")),
  updateSetting: (payload) => unwrap(api.patch("/admin/setting", payload)),

  listApprovals: (params = {}) => unwrap(api.get("/admin/approvals", { params })),
  approveRequest: (id) => unwrap(api.post(`/admin/approvals/${id}/approve`)),
  rejectRequest: (id) => unwrap(api.post(`/admin/approvals/${id}/reject`)),

  listUsers: (params = {}) => unwrap(api.get("/admin/users", { params })),
  createUser: (payload) => unwrap(api.post("/admin/users", payload)),
  updateUser: (id, payload) => unwrap(api.patch(`/admin/users/${id}`, payload)),
  deleteUser: (id) => unwrap(api.delete(`/admin/users/${id}`)),
};

export default api;
