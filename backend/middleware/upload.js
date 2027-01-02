import multer from "multer";
import { AppError } from "./errorHandler.js";
import {
  VALID_ATTACHMENT_MIME,
  VALID_RESUME_MIME,
  VALID_VIDEO_MIME,
  MAX_VIDEO_SIZE,
  MAX_RESUME_SIZE,
  validateAttachmentFile,
  validateFile,
} from "../validators/validate.js";

const storage = multer.memoryStorage();

const ALLOWED_MEDIA_MIME = [...VALID_ATTACHMENT_MIME, ...VALID_VIDEO_MIME];

const baseFileFilter = (_req, file, cb) => {
  if (!ALLOWED_MEDIA_MIME.includes(file.mimetype)) {
    return cb(new AppError(`Unsupported file type: ${file.mimetype}`, 400));
  }
  return cb(null, true);
};

const resumeFileFilter = (_req, file, cb) => {
  if (!VALID_RESUME_MIME.includes(file.mimetype)) {
    return cb(new AppError(`Resume file must be PDF, PNG, or JPG (${VALID_RESUME_MIME.join(", ")})`, 400));
  }
  return cb(null, true);
};

/**
 * Upload handler for Projects: supports `attachments` (images/docs) + optional `demoVideo`.
 */
export const projectUpload = multer({
  storage,
  fileFilter: baseFileFilter,
  limits: {
    fileSize: MAX_VIDEO_SIZE,
    files: 11,
  },
}).fields([
  { name: "attachments", maxCount: 10 },
  { name: "demoVideo", maxCount: 1 },
]);

/**
 * Upload handler for Certificates, Experience, Blogs: supports `attachments`.
 */
export const attachmentUpload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    if (!VALID_ATTACHMENT_MIME.includes(file.mimetype)) {
      return cb(new AppError(`Unsupported attachment type: ${file.mimetype}`, 400));
    }
    return cb(null, true);
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max per doc (images checked at 5 MB below)
    files: 10,
  },
}).array("attachments", 10);

/**
 * Upload handler for Resume: single file PDF, PNG, or JPG max 5 MB.
 */
export const resumeUpload = multer({
  storage,
  fileFilter: resumeFileFilter,
  limits: {
    fileSize: MAX_RESUME_SIZE,
    files: 1,
  },
}).single("file");

/**
 * Validate uploaded files against strict per-category MIME and size limits.
 */
export function validateUploadedAttachments(files = []) {
  for (const file of files) {
    const check = validateAttachmentFile(file);
    if (!check.ok) throw new AppError(check.error, 400);
  }
}

export function validateUploadedVideo(file) {
  if (!file) return;
  const check = validateFile(file, {
    allowedMimes: VALID_VIDEO_MIME,
    maxSize: MAX_VIDEO_SIZE,
  });
  if (!check.ok) throw new AppError(check.error, 400);
}

export function validateUploadedResume(file) {
  const check = validateFile(file, {
    allowedMimes: VALID_RESUME_MIME,
    maxSize: MAX_RESUME_SIZE,
  });
  if (!check.ok) throw new AppError(check.error, 400);
}

export default {
  projectUpload,
  attachmentUpload,
  resumeUpload,
  validateUploadedAttachments,
  validateUploadedVideo,
  validateUploadedResume,
};