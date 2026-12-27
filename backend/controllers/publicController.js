import Project from "../models/Project.js";
import Certificate from "../models/Certificate.js";
import Experience from "../models/Experience.js";
import Blog from "../models/Blog.js";
import Resume from "../models/Resume.js";
import { AppError } from "../middleware/errorHandler.js";
import { sendSuccess } from "../utils/response.js";
import { getOrCreateSiteConfig } from "../utils/siteConfig.js";
import {
  isValidEmail,
  isValidObjectId,
  isValidSlug,
  validateTextField,
} from "../validators/validate.js";
import { sendContactEmail } from "../services/mailer.js";

const PUBLIC_FILTER = { isVisible: true, status: "active" };

export async function getHome(_req, res) {
  const config = await getOrCreateSiteConfig();
  const limits = config.limits;

  const [projects, certificates, experience, blogs, resume] = await Promise.all([
    Project.find(PUBLIC_FILTER)
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(limits.projects)
      .select("-requestedBy -createdBy")
      .lean(),
    Certificate.find(PUBLIC_FILTER)
      .sort({ createdAt: -1 })
      .limit(limits.certificates)
      .select("-requestedBy -createdBy")
      .lean(),
    Experience.find(PUBLIC_FILTER)
      .sort({ createdAt: -1 })
      .limit(limits.experience)
      .select("-requestedBy -createdBy")
      .lean(),
    Blog.find(PUBLIC_FILTER)
      .sort({ createdAt: -1 })
      .limit(limits.blogs)
      .select("-requestedBy -createdBy")
      .lean(),
    Resume.findOne(PUBLIC_FILTER)
      .sort({ createdAt: -1 })
      .select("title description file createdAt updatedAt")
      .lean(),
  ]);

  return sendSuccess(
    res,
    {
      limits,
      projects,
      certificates,
      experience,
      blogs,
      resume,
    },
    {
      meta: {
        counts: {
          projects: projects.length,
          certificates: certificates.length,
          experience: experience.length,
          blogs: blogs.length,
        },
      },
    }
  );
}

export async function getAbout(_req, res) {
  const config = await getOrCreateSiteConfig();
  const experience = await Experience.find(PUBLIC_FILTER)
    .sort({ createdAt: -1 })
    .limit(config.limits.experience)
    .select("-requestedBy -createdBy")
    .lean();

  return sendSuccess(res, { experience }, { meta: { limit: config.limits.experience, total: experience.length } });
}

export async function getProjects(_req, res) {
  const config = await getOrCreateSiteConfig();
  const projects = await Project.find(PUBLIC_FILTER)
    .sort({ isPinned: -1, createdAt: -1 })
    .limit(config.limits.projects)
    .select("-requestedBy -createdBy")
    .lean();

  return sendSuccess(res, projects, { meta: { limit: config.limits.projects, total: projects.length } });
}

export async function getProjectBySlug(req, res) {
  const slug = String(req.params.slug || "").trim().toLowerCase();
  if (!isValidSlug(slug)) {
    throw new AppError("Invalid project slug", 400);
  }

  const project = await Project.findOne({ ...PUBLIC_FILTER, slug })
    .select("-requestedBy -createdBy")
    .lean();
  if (!project) {
    throw new AppError("Project not found", 404);
  }

  return sendSuccess(res, project);
}

export async function getCertificates(_req, res) {
  const config = await getOrCreateSiteConfig();
  const certificates = await Certificate.find(PUBLIC_FILTER)
    .sort({ createdAt: -1 })
    .limit(config.limits.certificates)
    .select("-requestedBy -createdBy")
    .lean();

  return sendSuccess(res, certificates, { meta: { limit: config.limits.certificates, total: certificates.length } });
}

export async function getCertificateById(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError("Invalid certificate ID", 400);
  }

  const certificate = await Certificate.findOne({ ...PUBLIC_FILTER, _id: id })
    .select("-requestedBy -createdBy")
    .lean();
  if (!certificate) {
    throw new AppError("Certificate not found", 404);
  }

  return sendSuccess(res, certificate);
}

export async function getExperienceById(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    throw new AppError("Invalid experience ID", 400);
  }

  const experience = await Experience.findOne({ ...PUBLIC_FILTER, _id: id })
    .select("-requestedBy -createdBy")
    .lean();
  if (!experience) {
    throw new AppError("Experience not found", 404);
  }

  return sendSuccess(res, experience);
}

export async function getBlogs(_req, res) {
  const config = await getOrCreateSiteConfig();
  const blogs = await Blog.find(PUBLIC_FILTER)
    .sort({ createdAt: -1 })
    .limit(config.limits.blogs)
    .select("-requestedBy -createdBy")
    .lean();

  return sendSuccess(res, blogs, { meta: { limit: config.limits.blogs, total: blogs.length } });
}

export async function getBlogBySlug(req, res) {
  const slug = String(req.params.slug || "").trim().toLowerCase();
  if (!isValidSlug(slug)) {
    throw new AppError("Invalid blog slug", 400);
  }

  const blog = await Blog.findOne({ ...PUBLIC_FILTER, slug })
    .select("-requestedBy -createdBy")
    .lean();
  if (!blog) {
    throw new AppError("Blog post not found", 404);
  }

  return sendSuccess(res, blog);
}

export async function getActiveResume(_req, res) {
  const resume = await Resume.findOne(PUBLIC_FILTER)
    .sort({ createdAt: -1 })
    .select("title description file createdAt updatedAt")
    .lean();

  if (!resume) {
    throw new AppError("No active resume available", 404);
  }

  return sendSuccess(res, resume);
}

export async function submitContact(req, res) {
  const body = req.body || {};
  const nameCheck = validateTextField(body.name, { label: "Name", min: 2, max: 100 });
  if (!nameCheck.ok) throw new AppError(nameCheck.error, 400);

  if (!isValidEmail(body.email)) {
    throw new AppError("A valid email address is required", 400);
  }

  const subjectCheck = validateTextField(body.subject, { label: "Subject", min: 3, max: 150 });
  if (!subjectCheck.ok) throw new AppError(subjectCheck.error, 400);

  const messageCheck = validateTextField(body.message, { label: "Message", min: 10, max: 3000 });
  if (!messageCheck.ok) throw new AppError(messageCheck.error, 400);

  const result = await sendContactEmail({
    name: nameCheck.value,
    email: body.email.trim().toLowerCase(),
    subject: subjectCheck.value,
    message: messageCheck.value,
  });

  return sendSuccess(
    res,
    { sent: true, messageId: result.messageId },
    { statusCode: 201 }
  );
}

export default {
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
};
