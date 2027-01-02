import mongoose from "mongoose";
import validator from "validator";

/**
 * Express 5-safe validation helpers.
 * All synchronous; operate on plain values/files with no req.query mutation.
 */

// Anti-junk: reject non-strings, empty, single-character, numbers-only, or symbols-only inputs
export function isJunkText(text) {
  if (typeof text !== "string") return true;
  const trimmed = text.trim();
  if (trimmed.length === 0) return true;
  if (trimmed.length === 1) return true; // single character
  if (/^[0-9]+$/.test(trimmed)) return true; // numbers only
  if (/^[^a-zA-Z0-9]+$/.test(trimmed)) return true; // symbols only
  return false;
}

export function minLength(text, min) {
  return typeof text === "string" && text.trim().length >= min;
}

export function maxLength(text, max) {
  return typeof text === "string" && text.trim().length <= max;
}

export function isValidHttpUrl(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function isValidEmail(value) {
  return typeof value === "string" && validator.isEmail(value.trim());
}

export function isValidObjectId(value) {
  return typeof value === "string" && mongoose.Types.ObjectId.isValid(value);
}

export function toSlug(value) {
  if (typeof value !== "string") return "";
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function isValidSlug(value) {
  return (
    typeof value === "string" &&
    value.length >= 2 &&
    value.length <= 120 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
  );
}

export function validateTextField(value, { label, min = 2, max = 5000, required = true } = {}) {
  if (value === undefined || value === null || (typeof value === "string" && !value.trim())) {
    return required ? { ok: false, error: `${label || "Field"} is required` } : { ok: true, value: "" };
  }
  if (typeof value !== "string") {
    return { ok: false, error: `${label || "Field"} must be a string` };
  }
  const trimmed = value.trim();
  if (!minLength(trimmed, min)) {
    return { ok: false, error: `${label || "Field"} must be at least ${min} characters` };
  }
  if (!maxLength(trimmed, max)) {
    return { ok: false, error: `${label || "Field"} must be at most ${max} characters` };
  }
  if (isJunkText(trimmed)) {
    return { ok: false, error: `${label || "Field"} cannot be single-character, numbers-only, or symbols-only` };
  }
  return { ok: true, value: trimmed };
}

export function parseBoolean(value, fallback = false) {
  if (typeof value === "boolean") return value;
  if (value === "true" || value === "1") return true;
  if (value === "false" || value === "0") return false;
  return fallback;
}

export function parseStringArray(input) {
  if (input === undefined || input === null || input === "") return [];
  let list = input;
  if (typeof input === "string") {
    const trimmed = input.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        list = JSON.parse(trimmed);
      } catch {
        list = trimmed.split(",");
      }
    } else {
      list = trimmed.split(",");
    }
  }
  if (!Array.isArray(list)) return [];
  return [...new Set(list.map((item) => String(item).trim()).filter(Boolean))];
}

export function parseLinks(input) {
  if (input === undefined || input === null || input === "") return { ok: true, value: [] };
  let list = input;
  if (typeof input === "string") {
    try {
      list = JSON.parse(input);
    } catch {
      return { ok: false, error: "links must be a valid JSON array" };
    }
  }
  if (!Array.isArray(list)) return { ok: false, error: "links must be an array" };

  const normalized = [];
  for (const item of list) {
    if (!item || typeof item !== "object") {
      return { ok: false, error: "Each link must be an object with label and url" };
    }
    const labelCheck = validateTextField(item.label, { label: "Link label", min: 2, max: 80 });
    if (!labelCheck.ok) return labelCheck;
    if (!isValidHttpUrl(item.url)) {
      return { ok: false, error: `Invalid URL for link "${labelCheck.value}". Must be http/https.` };
    }
    normalized.push({ label: labelCheck.value, url: item.url.trim() });
  }
  return { ok: true, value: normalized };
}

export const VALID_IMAGE_MIME = ["image/jpeg", "image/png", "image/webp"];
export const VALID_DOC_MIME = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
export const VALID_ATTACHMENT_MIME = [...VALID_IMAGE_MIME, ...VALID_DOC_MIME];
export const VALID_RESUME_MIME = ["application/pdf", "image/png", "image/jpeg"];
export const VALID_VIDEO_MIME = ["video/mp4", "video/webm"];

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
export const MAX_DOC_SIZE = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_SIZE = 25 * 1024 * 1024; // 25 MB
export const MAX_RESUME_SIZE = 5 * 1024 * 1024; // 5 MB

export function validateFile(file, options = {}) {
  const { allowedMimes, maxSize } = options;
  if (!file) return { ok: false, error: "File is required" };
  if (!Array.isArray(allowedMimes) || !allowedMimes.includes(file.mimetype)) {
    return { ok: false, error: `Unsupported file type: ${file.mimetype}` };
  }
  const effectiveMax =
    typeof maxSize === "number"
      ? maxSize
      : VALID_IMAGE_MIME.includes(file.mimetype)
        ? MAX_IMAGE_SIZE
        : VALID_VIDEO_MIME.includes(file.mimetype)
          ? MAX_VIDEO_SIZE
          : MAX_DOC_SIZE;
  if (typeof file.size !== "number" || file.size <= 0) {
    return { ok: false, error: "Uploaded file is empty" };
  }
  if (file.size > effectiveMax) {
    return { ok: false, error: `File size exceeds limit (${Math.round(effectiveMax / (1024 * 1024))} MB)` };
  }
  return { ok: true };
}

export function validateAttachmentFile(file) {
  if (!file) return { ok: false, error: "File is required" };
  const isImage = VALID_IMAGE_MIME.includes(file.mimetype);
  const isDoc = VALID_DOC_MIME.includes(file.mimetype);
  if (!isImage && !isDoc) {
    return { ok: false, error: `Unsupported attachment type: ${file.mimetype}` };
  }
  return validateFile(file, {
    allowedMimes: isImage ? VALID_IMAGE_MIME : VALID_DOC_MIME,
    maxSize: isImage ? MAX_IMAGE_SIZE : MAX_DOC_SIZE,
  });
}

export default {
  isJunkText,
  minLength,
  maxLength,
  isValidHttpUrl,
  isValidEmail,
  isValidObjectId,
  toSlug,
  isValidSlug,
  validateTextField,
  parseBoolean,
  parseStringArray,
  parseLinks,
  validateFile,
  validateAttachmentFile,
  VALID_IMAGE_MIME,
  VALID_DOC_MIME,
  VALID_ATTACHMENT_MIME,
  VALID_RESUME_MIME,
  VALID_VIDEO_MIME,
  MAX_IMAGE_SIZE,
  MAX_DOC_SIZE,
  MAX_VIDEO_SIZE,
  MAX_RESUME_SIZE,
};