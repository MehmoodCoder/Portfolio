import { Router } from "express";
import { requireAdmin } from "../middleware/auth.js";
import {
  projectUpload,
  attachmentUpload,
  resumeUpload,
} from "../middleware/upload.js";
import {
  getOverview,
  getUploadSignature,
  listProjects,
  createProject,
  updateProject,
  listCertificates,
  createCertificate,
  updateCertificate,
  listExperience,
  createExperience,
  updateExperience,
  listBlogs,
  createBlog,
  updateBlog,
  listResumes,
  createResume,
  updateResume,
  deleteContent,
} from "../controllers/adminController.js";
import ownerRoutes from "./ownerRoutes.js";

const router = Router();

// All /api/admin/* endpoints require Clerk auth + active MongoDB Users record
router.use(requireAdmin);

// Mount owner-only routes FIRST so DELETE /api/admin/users/:id never hits /:type/:id
router.use("/", ownerRoutes);

// Shared admin & owner overview and signed Cloudinary upload params
router.get("/overview", getOverview);
router.get("/upload-signature", getUploadSignature);

// Projects CRUD
router.get("/projects", listProjects);
router.post("/projects", projectUpload, createProject);
router.patch("/projects/:id", projectUpload, updateProject);

// Certificates CRUD
router.get("/certificates", listCertificates);
router.post("/certificates", attachmentUpload, createCertificate);
router.patch("/certificates/:id", attachmentUpload, updateCertificate);

// Experience CRUD
router.get("/experience", listExperience);
router.post("/experience", attachmentUpload, createExperience);
router.patch("/experience/:id", attachmentUpload, updateExperience);

// Blogs CRUD
router.get("/blogs", listBlogs);
router.post("/blogs", attachmentUpload, createBlog);
router.patch("/blogs/:id", attachmentUpload, updateBlog);

// Resumes CRUD
router.get("/resumes", listResumes);
router.post("/resumes", resumeUpload, createResume);
router.patch("/resumes/:id", resumeUpload, updateResume);

// Unified delete (Admin -> pending_delete approval | Owner -> direct delete + Cloudinary cleanup)
router.delete("/:type/:id", deleteContent);

export default router;
