import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { AppError } from "../middleware/errorHandler.js";
import {
  VALID_IMAGE_MIME,
  VALID_VIDEO_MIME,
} from "../validators/validate.js";

export const BASE_FOLDER = "mh-portfolio";

let configured = false;

function ensureConfigured() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (
    !cloudName ||
    !apiKey ||
    !apiSecret ||
    apiKey === "replace_me" ||
    apiSecret === "replace_me"
  ) {
    throw new AppError("Cloudinary storage is not configured", 503);
  }

  if (!configured) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    configured = true;
  }

  return cloudinary;
}

export function isCloudinaryConfigured() {
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      apiKey &&
      apiSecret &&
      apiKey !== "replace_me" &&
      apiSecret !== "replace_me"
  );
}

export function getResourceType(mimeType) {
  if (mimeType === "application/pdf") return "raw";
  if (VALID_IMAGE_MIME.includes(mimeType)) return "image";
  if (VALID_VIDEO_MIME.includes(mimeType)) return "video";
  return "raw";
}

function buildFolder(subfolder = "") {
  const clean = String(subfolder)
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-zA-Z0-9/_-]/g, "");
  return clean ? `${BASE_FOLDER}/${clean}` : BASE_FOLDER;
}

function sanitizePublicIdBase(fileName = "asset") {
  const ext = path.extname(fileName);
  const base = path.basename(fileName, ext);
  const slug = base
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return `${slug || "file"}-${Date.now()}-${Math.round(Math.random() * 1e6)}`;
}

/**
 * Upload a multer memory-storage file buffer to Cloudinary under `mh-portfolio/`.
 * Returns an object matching `attachmentSchema`.
 */
export async function uploadBuffer(file, subfolder = "") {
  const client = ensureConfigured();
  if (!file || !file.buffer) {
    throw new AppError("Invalid file upload buffer", 400);
  }

  const resourceType = getResourceType(file.mimetype);
  const folder = buildFolder(subfolder);
  const ext = path.extname(file.originalname || "").toLowerCase();
  const publicIdBase = sanitizePublicIdBase(file.originalname);

  const uploadOptions = {
    folder,
    resource_type: resourceType,
    public_id: resourceType === "raw" ? `${publicIdBase}${ext}` : publicIdBase,
    overwrite: false,
  };

  const result = await new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream(uploadOptions, (err, res) => {
      if (err) return reject(err);
      resolve(res);
    });
    stream.end(file.buffer);
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    resourceType,
    mimeType: file.mimetype,
    fileName: file.originalname || publicIdBase,
    fileSize: file.size || result.bytes || file.buffer.length,
  };
}

/**
 * Upload multiple files; rolls back any uploaded assets if one fails.
 */
export async function uploadMany(files = [], subfolder = "") {
  const uploaded = [];
  try {
    for (const file of files) {
      const asset = await uploadBuffer(file, subfolder);
      uploaded.push(asset);
    }
    return uploaded;
  } catch (err) {
    if (uploaded.length > 0) {
      await deleteAttachments(uploaded);
    }
    throw err;
  }
}

/**
 * Safely delete a single asset from Cloudinary by `publicId` and `resourceType`.
 */
export async function deleteByPublicId(publicId, resourceType = "image") {
  if (!publicId || !isCloudinaryConfigured()) return false;
  const client = ensureConfigured();

  // Only permit deletions inside our dedicated mh-portfolio/ namespace
  if (!String(publicId).startsWith(`${BASE_FOLDER}/`)) {
    console.warn(`[cloudinary] Refused to delete asset outside ${BASE_FOLDER}/: ${publicId}`);
    return false;
  }

  try {
    const validType = ["image", "raw", "video"].includes(resourceType)
      ? resourceType
      : "image";
    const result = await client.uploader.destroy(publicId, {
      resource_type: validType,
      invalidate: true,
    });
    return result?.result === "ok" || result?.result === "not found";
  } catch (err) {
    console.warn(`[cloudinary] Failed to delete ${publicId}:`, err.message);
    return false;
  }
}

/**
 * Delete a list of Attachment subdocuments from Cloudinary.
 */
export async function deleteAttachments(items = []) {
  const validItems = items.filter((item) => item && item.publicId);
  if (validItems.length === 0) return [];
  return Promise.all(
    validItems.map((item) => deleteByPublicId(item.publicId, item.resourceType))
  );
}

/**
 * Generate signed upload parameters for direct browser-to-Cloudinary uploads
 * (recommended for optional project demo videos up to 25 MB and resume PDFs).
 */
export function createSignedUploadParams(subfolder = "resumes", resourceType = "raw") {
  const client = ensureConfigured();
  const allowedTypes = ["image", "raw", "video"];
  if (!allowedTypes.includes(resourceType)) {
    throw new AppError("Invalid resourceType for signed upload", 400);
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = buildFolder(subfolder);
  const paramsToSign = { folder, timestamp };

  const signature = client.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET
  );

  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    folder,
    resourceType,
    timestamp,
    signature,
  };
}

export default {
  BASE_FOLDER,
  isCloudinaryConfigured,
  getResourceType,
  uploadBuffer,
  uploadMany,
  deleteByPublicId,
  deleteAttachments,
  createSignedUploadParams,
};
