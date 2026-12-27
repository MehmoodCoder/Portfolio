import { Router } from "express";
import {
  getHome,
  getAbout,
  getProjects,
  getProjectBySlug,
  getCertificates,
  getCertificateById,
  getExperienceById,
  getBlogs,
  getBlogBySlug,
  getActiveResume,
  submitContact,
} from "../controllers/publicController.js";
import { contactRateLimiter } from "../middleware/rateLimit.js";

const router = Router();

// Public portfolio endpoints
router.get("/portfolio/home", getHome);
router.get("/portfolio/about", getAbout);
router.get("/portfolio/projects", getProjects);
router.get("/portfolio/projects/:slug", getProjectBySlug);
router.get("/portfolio/certificates", getCertificates);
router.get("/portfolio/certificates/:id", getCertificateById);
router.get("/portfolio/experience/:id", getExperienceById);
router.get("/portfolio/blogs", getBlogs);
router.get("/portfolio/blogs/:slug", getBlogBySlug);

// Public resume
router.get("/resume", getActiveResume);

// Rate-limited contact form
router.post("/contact", contactRateLimiter, submitContact);

export default router;
