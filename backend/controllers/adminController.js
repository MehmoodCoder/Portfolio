import Project from "../models/Project.js";
import Certificate from "../models/Certificate.js";
import Experience from "../models/Experience.js";
import Blog from "../models/Blog.js";
import Resume from "../models/Resume.js";
import ApprovalRequest from "../models/ApprovalRequest.js";
import ActivityLog from "../models/ActivityLog.js";
import { AppError } from "../middleware/errorHandler.js";
import {
  validateUploadedAttachments,
  validateUploadedVideo,
  validateUploadedResume,
} from "../middleware/upload.js";
import {
  BASE_FOLDER,
  uploadBuffer,
  uploadMany,
  deleteAttachments,
  deleteByPublicId,
  createSignedUploadParams,
} from "../services/cloudinary.js";
import {
  isValidHttpUrl,
  isValidObjectId,
  isValidSlug,
  toSlug,
  validateTextField,
  parseBoolean,
  parseStringArray,
  parseLinks,
  VALID_VIDEO_MIME,
  MAX_VIDEO_SIZE,
} from "../validators/validate.js";
import { sendSuccess } from "../utils/response.js";
import { logActivity } from "../utils/activityLogger.js";
import { getOrCreateSiteConfig } from "../utils/siteConfig.js";
import ENTITY_MAP from "../utils/entityMap.js";
import { parsePagination, paginateQuery } from "../utils/pagination.js";

function parseJsonField(raw, fallback) {
  if (raw === undefined || raw === null || raw === "") return fallback;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }
  return raw;
}

function validateDirectDemoVideo(rawVideo) {
  if (!rawVideo) return null;
  const parsed = typeof rawVideo === "string" ? parseJsonField(rawVideo, null) : rawVideo;
  if (!parsed || typeof parsed !== "object") {
    throw new AppError("Invalid demoVideo metadata", 400);
  }
  if (!isValidHttpUrl(parsed.url)) {
    throw new AppError("demoVideo.url must be a valid HTTP/HTTPS URL", 400);
  }
  if (!String(parsed.publicId || "").startsWith(`${BASE_FOLDER}/`)) {
    throw new AppError(`demoVideo.publicId must live under ${BASE_FOLDER}/`, 400);
  }
  if (!VALID_VIDEO_MIME.includes(parsed.mimeType)) {
    throw new AppError(`Unsupported demo video type: ${parsed.mimeType}`, 400);
  }
  if (typeof parsed.fileSize !== "number" || parsed.fileSize <= 0 || parsed.fileSize > MAX_VIDEO_SIZE) {
    throw new AppError("demoVideo.fileSize must be between 1 byte and 25 MB", 400);
  }
  return {
    url: parsed.url.trim(),
    publicId: parsed.publicId.trim(),
    resourceType: "video",
    mimeType: parsed.mimeType,
    fileName: String(parsed.fileName || "demo-video").trim().slice(0, 120),
    fileSize: parsed.fileSize,
  };
}

function normalizeCaseStudyUrl(value) {
  if (value === undefined || value === null || (typeof value === "string" && !value.trim())) {
    return null;
  }
  if (!isValidHttpUrl(value)) {
    throw new AppError("caseStudyUrl must be a valid HTTP/HTTPS URL", 400);
  }
  return value.trim();
}

function splitAttachmentsForRemoval(existing = [], removeIdsRaw) {
  const removeIds = new Set(parseStringArray(removeIdsRaw).map(String));
  if (removeIds.size === 0) {
    return { kept: existing, removed: [] };
  }
  const kept = [];
  const removed = [];
  for (const item of existing) {
    if (removeIds.has(String(item._id)) || removeIds.has(String(item.publicId))) {
      removed.push(item);
    } else {
      kept.push(item);
    }
  }
  return { kept, removed };
}

/* ==================== OVERVIEW & SIGNED UPLOAD ==================== */

export async function getOverview(req, res) {
  const { page, limit } = parsePagination(req.query);
  const [
    projectsTotal,
    projectsVisible,
    certificatesTotal,
    certificatesVisible,
    experienceTotal,
    experienceVisible,
    blogsTotal,
    blogsVisible,
    resumesTotal,
    pendingApprovals,
    logsResult,
    config,
  ] = await Promise.all([
    Project.countDocuments({}),
    Project.countDocuments({ isVisible: true, status: "active" }),
    Certificate.countDocuments({}),
    Certificate.countDocuments({ isVisible: true, status: "active" }),
    Experience.countDocuments({}),
    Experience.countDocuments({ isVisible: true, status: "active" }),
    Blog.countDocuments({}),
    Blog.countDocuments({ isVisible: true, status: "active" }),
    Resume.countDocuments({}),
    ApprovalRequest.countDocuments({ status: "pending" }),
    paginateQuery(ActivityLog.find({}).sort({ createdAt: -1 }), { page, limit }),
    getOrCreateSiteConfig(),
  ]);
  const recentLogs = logsResult.items;

  return sendSuccess(res, {
    metrics: {
      projects: { total: projectsTotal, visible: projectsVisible },
      certificates: { total: certificatesTotal, visible: certificatesVisible },
      experience: { total: experienceTotal, visible: experienceVisible },
      blogs: { total: blogsTotal, visible: blogsVisible },
      resumes: { total: resumesTotal },
      pendingApprovals: req.user.role === "owner" ? pendingApprovals : undefined,
    },
    limits: config.limits,
    recentLogs,
  }, { meta: logsResult.meta });
}

export async function getUploadSignature(req, res) {
  const subfolder = String(req.query.subfolder || "projects/videos");
  const resourceType = String(req.query.resourceType || "video");
  const params = createSignedUploadParams(subfolder, resourceType);
  return sendSuccess(res, params);
}

/* ==================== PROJECTS ==================== */

export async function listProjects(req, res) {
  const { page, limit } = parsePagination(req.query);
  const { items, meta } = await paginateQuery(
    Project.find({}).sort({ isPinned: -1, createdAt: -1 }),
    { page, limit }
  );
  return sendSuccess(res, items, { meta });
}

export async function createProject(req, res) {
  const body = req.body || {};
  const titleCheck = validateTextField(body.title, { label: "Project title", min: 2, max: 120 });
  if (!titleCheck.ok) throw new AppError(titleCheck.error, 400);

  const descCheck = validateTextField(body.description, {
    label: "Project description",
    min: 10,
    max: 5000,
  });
  if (!descCheck.ok) throw new AppError(descCheck.error, 400);

  const slug = body.slug ? toSlug(String(body.slug)) : toSlug(titleCheck.value);
  if (!isValidSlug(slug)) throw new AppError("Invalid project slug", 400);

  const linksCheck = parseLinks(body.links);
  if (!linksCheck.ok) throw new AppError(linksCheck.error, 400);

  const attachmentFiles = req.files?.attachments || [];
  const demoVideoFile = req.files?.demoVideo?.[0] || null;

  if (attachmentFiles.length < 1) {
    throw new AppError("At least 1 project attachment is required", 400);
  }
  validateUploadedAttachments(attachmentFiles);
  validateUploadedVideo(demoVideoFile);

  const uploadedAttachments = await uploadMany(attachmentFiles, "projects");
  let uploadedDemoVideo = null;

  try {
    if (demoVideoFile) {
      uploadedDemoVideo = await uploadBuffer(demoVideoFile, "projects/videos");
    } else if (body.demoVideo) {
      uploadedDemoVideo = validateDirectDemoVideo(body.demoVideo);
    }

    const project = await Project.create({
      title: titleCheck.value,
      slug,
      description: descCheck.value,
      caseStudyUrl: normalizeCaseStudyUrl(body.caseStudyUrl),
      tags: parseStringArray(body.tags),
      techStack: parseStringArray(body.techStack),
      links: linksCheck.value,
      attachments: uploadedAttachments,
      demoVideo: uploadedDemoVideo,
      isVisible: parseBoolean(body.isVisible, false),
      isPinned: parseBoolean(body.isPinned, false),
      createdBy: req.user._id,
    });

    await logActivity({
      actor: req.user,
      actionType: "create",
      entityType: "Project",
      summary: `Created project "${project.title}"`,
    });

    return sendSuccess(res, project, { statusCode: 201 });
  } catch (err) {
    await deleteAttachments([
      ...uploadedAttachments,
      ...(demoVideoFile && uploadedDemoVideo ? [uploadedDemoVideo] : []),
    ]);
    throw err;
  }
}

export async function updateProject(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) throw new AppError("Invalid project ID", 400);

  const project = await Project.findById(id);
  if (!project) throw new AppError("Project not found", 404);

  const body = req.body || {};

  if (body.title !== undefined) {
    const check = validateTextField(body.title, { label: "Project title", min: 2, max: 120 });
    if (!check.ok) throw new AppError(check.error, 400);
    project.title = check.value;
  }
  if (body.slug !== undefined) {
    const slug = toSlug(String(body.slug));
    if (!isValidSlug(slug)) throw new AppError("Invalid project slug", 400);
    project.slug = slug;
  }
  if (body.description !== undefined) {
    const check = validateTextField(body.description, {
      label: "Project description",
      min: 10,
      max: 5000,
    });
    if (!check.ok) throw new AppError(check.error, 400);
    project.description = check.value;
  }
  if (body.caseStudyUrl !== undefined) {
    project.caseStudyUrl = normalizeCaseStudyUrl(body.caseStudyUrl);
  }
  if (body.tags !== undefined) project.tags = parseStringArray(body.tags);
  if (body.techStack !== undefined) project.techStack = parseStringArray(body.techStack);
  if (body.links !== undefined) {
    const check = parseLinks(body.links);
    if (!check.ok) throw new AppError(check.error, 400);
    project.links = check.value;
  }
  if (body.isVisible !== undefined) project.isVisible = parseBoolean(body.isVisible, project.isVisible);
  if (body.isPinned !== undefined) project.isPinned = parseBoolean(body.isPinned, project.isPinned);

  const newFiles = req.files?.attachments || [];
  const newVideoFile = req.files?.demoVideo?.[0] || null;
  validateUploadedAttachments(newFiles);
  validateUploadedVideo(newVideoFile);

  const { kept, removed } = splitAttachmentsForRemoval(project.attachments, body.removeAttachmentIds);
  if (kept.length + newFiles.length < 1) {
    throw new AppError("Project must retain at least 1 attachment", 400);
  }

  const uploadedNew = newFiles.length > 0 ? await uploadMany(newFiles, "projects") : [];
  let newVideo = null;
  let oldVideoToDelete = null;

  try {
    if (newVideoFile) {
      newVideo = await uploadBuffer(newVideoFile, "projects/videos");
      oldVideoToDelete = project.demoVideo;
      project.demoVideo = newVideo;
    } else if (body.demoVideo) {
      newVideo = validateDirectDemoVideo(body.demoVideo);
      if (project.demoVideo && project.demoVideo.publicId !== newVideo.publicId) {
        oldVideoToDelete = project.demoVideo;
      }
      project.demoVideo = newVideo;
    } else if (parseBoolean(body.removeDemoVideo, false) && project.demoVideo) {
      oldVideoToDelete = project.demoVideo;
      project.demoVideo = null;
    }

    project.attachments = [...kept, ...uploadedNew];
    await project.save();
  } catch (err) {
    await deleteAttachments([
      ...uploadedNew,
      ...(newVideoFile && newVideo ? [newVideo] : []),
    ]);
    throw err;
  }

  const cleanupTargets = [...removed, ...(oldVideoToDelete ? [oldVideoToDelete] : [])];
  if (cleanupTargets.length > 0) await deleteAttachments(cleanupTargets);

  await logActivity({
    actor: req.user,
    actionType: "update",
    entityType: "Project",
    summary: `Updated project "${project.title}"`,
  });

  return sendSuccess(res, project);
}

/* ==================== CERTIFICATES ==================== */

export async function listCertificates(req, res) {
  const { page, limit } = parsePagination(req.query);
  const { items, meta } = await paginateQuery(
    Certificate.find({}).sort({ createdAt: -1 }),
    { page, limit }
  );
  return sendSuccess(res, items, { meta });
}

export async function createCertificate(req, res) {
  const body = req.body || {};
  const titleCheck = validateTextField(body.title, { label: "Certificate title", min: 2, max: 150 });
  if (!titleCheck.ok) throw new AppError(titleCheck.error, 400);

  const issuerCheck = validateTextField(body.issuer, { label: "Issuer", min: 2, max: 120 });
  if (!issuerCheck.ok) throw new AppError(issuerCheck.error, 400);

  const dateCheck = validateTextField(body.issueDate, { label: "Issue date", min: 3, max: 50 });
  if (!dateCheck.ok && !(typeof body.issueDate === "string" && /^\d{4}(?:-\d{2})?(?:-\d{2})?$/.test(body.issueDate.trim()))) {
    throw new AppError(dateCheck.error || "Issue date is required", 400);
  }
  const issueDate = String(body.issueDate).trim();

  const credentialUrl = body.credentialUrl ? String(body.credentialUrl).trim() : "";
  if (credentialUrl && !isValidHttpUrl(credentialUrl)) {
    throw new AppError("Credential URL must be a valid HTTP/HTTPS URL", 400);
  }

  const files = Array.isArray(req.files) ? req.files : [];
  if (files.length < 1) {
    throw new AppError("At least 1 certificate attachment is required", 400);
  }
  validateUploadedAttachments(files);

  const uploaded = await uploadMany(files, "certificates");
  try {
    const certificate = await Certificate.create({
      title: titleCheck.value,
      issuer: issuerCheck.value,
      issueDate,
      credentialUrl,
      tags: parseStringArray(body.tags),
      attachments: uploaded,
      isVisible: parseBoolean(body.isVisible, false),
      createdBy: req.user._id,
    });

    await logActivity({
      actor: req.user,
      actionType: "create",
      entityType: "Certificate",
      summary: `Created certificate "${certificate.title}"`,
    });

    return sendSuccess(res, certificate, { statusCode: 201 });
  } catch (err) {
    await deleteAttachments(uploaded);
    throw err;
  }
}

export async function updateCertificate(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) throw new AppError("Invalid certificate ID", 400);

  const cert = await Certificate.findById(id);
  if (!cert) throw new AppError("Certificate not found", 404);

  const body = req.body || {};
  if (body.title !== undefined) {
    const check = validateTextField(body.title, { label: "Certificate title", min: 2, max: 150 });
    if (!check.ok) throw new AppError(check.error, 400);
    cert.title = check.value;
  }
  if (body.issuer !== undefined) {
    const check = validateTextField(body.issuer, { label: "Issuer", min: 2, max: 120 });
    if (!check.ok) throw new AppError(check.error, 400);
    cert.issuer = check.value;
  }
  if (body.issueDate !== undefined) {
    const trimmed = String(body.issueDate).trim();
    if (!trimmed) throw new AppError("Issue date cannot be empty", 400);
    cert.issueDate = trimmed;
  }
  if (body.credentialUrl !== undefined) {
    const url = String(body.credentialUrl || "").trim();
    if (url && !isValidHttpUrl(url)) {
      throw new AppError("Credential URL must be a valid HTTP/HTTPS URL", 400);
    }
    cert.credentialUrl = url;
  }
  if (body.tags !== undefined) cert.tags = parseStringArray(body.tags);
  if (body.isVisible !== undefined) cert.isVisible = parseBoolean(body.isVisible, cert.isVisible);

  const newFiles = Array.isArray(req.files) ? req.files : [];
  validateUploadedAttachments(newFiles);

  const { kept, removed } = splitAttachmentsForRemoval(cert.attachments, body.removeAttachmentIds);
  if (kept.length + newFiles.length < 1) {
    throw new AppError("Certificate must retain at least 1 attachment", 400);
  }

  const uploadedNew = newFiles.length > 0 ? await uploadMany(newFiles, "certificates") : [];
  try {
    cert.attachments = [...kept, ...uploadedNew];
    await cert.save();
  } catch (err) {
    await deleteAttachments(uploadedNew);
    throw err;
  }

  if (removed.length > 0) await deleteAttachments(removed);

  await logActivity({
    actor: req.user,
    actionType: "update",
    entityType: "Certificate",
    summary: `Updated certificate "${cert.title}"`,
  });

  return sendSuccess(res, cert);
}

/* ==================== EXPERIENCE ==================== */

export async function listExperience(req, res) {
  const { page, limit } = parsePagination(req.query);
  const { items, meta } = await paginateQuery(
    Experience.find({}).sort({ createdAt: -1 }),
    { page, limit }
  );
  return sendSuccess(res, items, { meta });
}

export async function createExperience(req, res) {
  const body = req.body || {};
  const roleCheck = validateTextField(body.roleTitle, { label: "Role title", min: 2, max: 120 });
  if (!roleCheck.ok) throw new AppError(roleCheck.error, 400);

  const orgCheck = validateTextField(body.organization, { label: "Organization", min: 2, max: 120 });
  if (!orgCheck.ok) throw new AppError(orgCheck.error, 400);

  const durCheck = validateTextField(body.duration, { label: "Duration", min: 3, max: 80 });
  if (!durCheck.ok) throw new AppError(durCheck.error, 400);

  const summaryCheck = validateTextField(body.summary, { label: "Summary", min: 10, max: 3000 });
  if (!summaryCheck.ok) throw new AppError(summaryCheck.error, 400);

  const files = Array.isArray(req.files) ? req.files : [];
  validateUploadedAttachments(files);

  const uploaded = files.length > 0 ? await uploadMany(files, "experience") : [];
  try {
    const exp = await Experience.create({
      roleTitle: roleCheck.value,
      organization: orgCheck.value,
      duration: durCheck.value,
      summary: summaryCheck.value,
      attachments: uploaded,
      isVisible: parseBoolean(body.isVisible, false),
      createdBy: req.user._id,
    });

    await logActivity({
      actor: req.user,
      actionType: "create",
      entityType: "Experience",
      summary: `Created experience "${exp.roleTitle}" at ${exp.organization}`,
    });

    return sendSuccess(res, exp, { statusCode: 201 });
  } catch (err) {
    await deleteAttachments(uploaded);
    throw err;
  }
}

export async function updateExperience(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) throw new AppError("Invalid experience ID", 400);

  const exp = await Experience.findById(id);
  if (!exp) throw new AppError("Experience not found", 404);

  const body = req.body || {};
  if (body.roleTitle !== undefined) {
    const check = validateTextField(body.roleTitle, { label: "Role title", min: 2, max: 120 });
    if (!check.ok) throw new AppError(check.error, 400);
    exp.roleTitle = check.value;
  }
  if (body.organization !== undefined) {
    const check = validateTextField(body.organization, { label: "Organization", min: 2, max: 120 });
    if (!check.ok) throw new AppError(check.error, 400);
    exp.organization = check.value;
  }
  if (body.duration !== undefined) {
    const check = validateTextField(body.duration, { label: "Duration", min: 3, max: 80 });
    if (!check.ok) throw new AppError(check.error, 400);
    exp.duration = check.value;
  }
  if (body.summary !== undefined) {
    const check = validateTextField(body.summary, { label: "Summary", min: 10, max: 3000 });
    if (!check.ok) throw new AppError(check.error, 400);
    exp.summary = check.value;
  }
  if (body.isVisible !== undefined) exp.isVisible = parseBoolean(body.isVisible, exp.isVisible);

  const newFiles = Array.isArray(req.files) ? req.files : [];
  validateUploadedAttachments(newFiles);

  const { kept, removed } = splitAttachmentsForRemoval(exp.attachments, body.removeAttachmentIds);
  const uploadedNew = newFiles.length > 0 ? await uploadMany(newFiles, "experience") : [];

  try {
    exp.attachments = [...kept, ...uploadedNew];
    await exp.save();
  } catch (err) {
    await deleteAttachments(uploadedNew);
    throw err;
  }

  if (removed.length > 0) await deleteAttachments(removed);

  await logActivity({
    actor: req.user,
    actionType: "update",
    entityType: "Experience",
    summary: `Updated experience "${exp.roleTitle}"`,
  });

  return sendSuccess(res, exp);
}

/* ==================== BLOGS ==================== */

export async function listBlogs(req, res) {
  const { page, limit } = parsePagination(req.query);
  const { items, meta } = await paginateQuery(
    Blog.find({}).sort({ createdAt: -1 }),
    { page, limit }
  );
  return sendSuccess(res, items, { meta });
}

export async function createBlog(req, res) {
  const body = req.body || {};
  const titleCheck = validateTextField(body.title, { label: "Blog title", min: 3, max: 160 });
  if (!titleCheck.ok) throw new AppError(titleCheck.error, 400);

  const excerptCheck = validateTextField(body.excerpt, { label: "Excerpt", min: 10, max: 500 });
  if (!excerptCheck.ok) throw new AppError(excerptCheck.error, 400);

  const contentCheck = validateTextField(body.content, { label: "Content", min: 20, max: 50000 });
  if (!contentCheck.ok) throw new AppError(contentCheck.error, 400);

  const slug = body.slug ? toSlug(String(body.slug)) : toSlug(titleCheck.value);
  if (!isValidSlug(slug)) throw new AppError("Invalid blog slug", 400);

  const files = Array.isArray(req.files) ? req.files : [];
  validateUploadedAttachments(files);

  const uploaded = files.length > 0 ? await uploadMany(files, "blogs") : [];
  try {
    const blog = await Blog.create({
      title: titleCheck.value,
      slug,
      excerpt: excerptCheck.value,
      content: contentCheck.value,
      tags: parseStringArray(body.tags),
      attachments: uploaded,
      isVisible: parseBoolean(body.isVisible, false),
      createdBy: req.user._id,
    });

    await logActivity({
      actor: req.user,
      actionType: "create",
      entityType: "Blog",
      summary: `Created blog post "${blog.title}"`,
    });

    return sendSuccess(res, blog, { statusCode: 201 });
  } catch (err) {
    await deleteAttachments(uploaded);
    throw err;
  }
}

export async function updateBlog(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) throw new AppError("Invalid blog ID", 400);

  const blog = await Blog.findById(id);
  if (!blog) throw new AppError("Blog post not found", 404);

  const body = req.body || {};
  if (body.title !== undefined) {
    const check = validateTextField(body.title, { label: "Blog title", min: 3, max: 160 });
    if (!check.ok) throw new AppError(check.error, 400);
    blog.title = check.value;
  }
  if (body.slug !== undefined) {
    const slug = toSlug(String(body.slug));
    if (!isValidSlug(slug)) throw new AppError("Invalid blog slug", 400);
    blog.slug = slug;
  }
  if (body.excerpt !== undefined) {
    const check = validateTextField(body.excerpt, { label: "Excerpt", min: 10, max: 500 });
    if (!check.ok) throw new AppError(check.error, 400);
    blog.excerpt = check.value;
  }
  if (body.content !== undefined) {
    const check = validateTextField(body.content, { label: "Content", min: 20, max: 50000 });
    if (!check.ok) throw new AppError(check.error, 400);
    blog.content = check.value;
  }
  if (body.tags !== undefined) blog.tags = parseStringArray(body.tags);
  if (body.isVisible !== undefined) blog.isVisible = parseBoolean(body.isVisible, blog.isVisible);

  const newFiles = Array.isArray(req.files) ? req.files : [];
  validateUploadedAttachments(newFiles);

  const { kept, removed } = splitAttachmentsForRemoval(blog.attachments, body.removeAttachmentIds);
  const uploadedNew = newFiles.length > 0 ? await uploadMany(newFiles, "blogs") : [];

  try {
    blog.attachments = [...kept, ...uploadedNew];
    await blog.save();
  } catch (err) {
    await deleteAttachments(uploadedNew);
    throw err;
  }

  if (removed.length > 0) await deleteAttachments(removed);

  await logActivity({
    actor: req.user,
    actionType: "update",
    entityType: "Blog",
    summary: `Updated blog post "${blog.title}"`,
  });

  return sendSuccess(res, blog);
}

/* ==================== RESUMES ==================== */

export async function listResumes(req, res) {
  const { page, limit } = parsePagination(req.query);
  const { items, meta } = await paginateQuery(
    Resume.find({}).sort({ createdAt: -1 }),
    { page, limit }
  );
  return sendSuccess(res, items, { meta });
}

export async function createResume(req, res) {
  const body = req.body || {};
  const titleCheck = validateTextField(body.title, { label: "Resume title", min: 2, max: 120 });
  if (!titleCheck.ok) throw new AppError(titleCheck.error, 400);

  const descCheck = validateTextField(body.description, {
    label: "Preview description",
    min: 10,
    max: 1500,
  });
  if (!descCheck.ok) throw new AppError(descCheck.error, 400);

  if (!req.file) {
    throw new AppError("Resume PDF file is required", 400);
  }
  validateUploadedResume(req.file);

  const uploadedFile = await uploadBuffer(req.file, "resumes");
  try {
    const resume = await Resume.create({
      title: titleCheck.value,
      description: descCheck.value,
      file: uploadedFile,
      isVisible: parseBoolean(body.isVisible, false),
      uploadedBy: {
        userId: req.user._id,
        name: req.user.name,
      },
    });

    await logActivity({
      actor: req.user,
      actionType: "create",
      entityType: "Resume",
      summary: `Uploaded resume "${resume.title}"`,
    });

    return sendSuccess(res, resume, { statusCode: 201 });
  } catch (err) {
    await deleteByPublicId(uploadedFile.publicId, uploadedFile.resourceType);
    throw err;
  }
}

export async function updateResume(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) throw new AppError("Invalid resume ID", 400);

  const resume = await Resume.findById(id);
  if (!resume) throw new AppError("Resume not found", 404);

  const body = req.body || {};
  if (body.title !== undefined) {
    const check = validateTextField(body.title, { label: "Resume title", min: 2, max: 120 });
    if (!check.ok) throw new AppError(check.error, 400);
    resume.title = check.value;
  }
  if (body.description !== undefined) {
    const check = validateTextField(body.description, {
      label: "Preview description",
      min: 10,
      max: 1500,
    });
    if (!check.ok) throw new AppError(check.error, 400);
    resume.description = check.value;
  }
  if (body.isVisible !== undefined) {
    resume.isVisible = parseBoolean(body.isVisible, resume.isVisible);
  }

  let newFile = null;
  let oldFileToDelete = null;

  if (req.file) {
    validateUploadedResume(req.file);
    newFile = await uploadBuffer(req.file, "resumes");
    oldFileToDelete = resume.file;
    resume.file = newFile;
  }

  try {
    await resume.save();
  } catch (err) {
    if (newFile) await deleteByPublicId(newFile.publicId, newFile.resourceType);
    throw err;
  }

  if (oldFileToDelete) {
    await deleteByPublicId(oldFileToDelete.publicId, oldFileToDelete.resourceType);
  }

  await logActivity({
    actor: req.user,
    actionType: "update",
    entityType: "Resume",
    summary: `Updated resume "${resume.title}"`,
  });

  return sendSuccess(res, resume);
}

/* ==================== UNIFIED DELETE (Admin -> pending_delete | Owner -> direct delete) ==================== */

export async function deleteContent(req, res) {
  const type = String(req.params.type || "").toLowerCase();
  const { id } = req.params;

  const entry = ENTITY_MAP[type];
  if (!entry) {
    throw new AppError(
      `Invalid content type "${type}". Must be one of: ${Object.keys(ENTITY_MAP).join(", ")}`,
      400
    );
  }
  if (!isValidObjectId(id)) {
    throw new AppError(`Invalid ${type} ID`, 400);
  }

  const doc = await entry.Model.findById(id);
  if (!doc) {
    throw new AppError(`${entry.entityType} not found`, 404);
  }

  const title = doc[entry.labelField] || id;

  // Owner: direct permanent delete + Cloudinary cleanup
  if (req.user.role === "owner") {
    const assets = entry.getAssets(doc);
    await entry.Model.deleteOne({ _id: doc._id });
    await ApprovalRequest.deleteMany({ targetType: type, targetId: doc._id });
    await deleteAttachments(assets);

    await logActivity({
      actor: req.user,
      actionType: "delete",
      entityType: entry.entityType,
      summary: `Permanently deleted ${type} "${title}"`,
    });

    return sendSuccess(res, { deleted: true, id: doc._id, type });
  }

  // Admin: request deletion -> pending_delete + ApprovalRequest
  if (doc.status === "pending_delete") {
    return sendSuccess(res, {
      deleted: false,
      pendingApproval: true,
      id: doc._id,
      type,
      message: "Deletion request is already pending owner approval",
    });
  }

  doc.status = "pending_delete";
  doc.requestedBy = {
    userId: req.user._id,
    name: req.user.name,
  };
  await doc.save();

  const existingPending = await ApprovalRequest.findOne({
    targetType: type,
    targetId: doc._id,
    status: "pending",
  });

  const approval =
    existingPending ||
    (await ApprovalRequest.create({
      targetType: type,
      targetId: doc._id,
      targetTitle: title,
      action: "delete",
      status: "pending",
      requestedBy: {
        userId: req.user._id,
        name: req.user.name,
      },
    }));

  await logActivity({
    actor: req.user,
    actionType: "delete_request",
    entityType: entry.entityType,
    summary: `Requested deletion of ${type} "${title}"`,
  });

  return sendSuccess(
    res,
    {
      deleted: false,
      pendingApproval: true,
      approvalId: approval._id,
      id: doc._id,
      type,
    },
    { statusCode: 202 }
  );
}

export default {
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
};
