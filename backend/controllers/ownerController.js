import { clerkClient } from "@clerk/express";
import User from "../models/User.js";
import SiteConfig from "../models/SiteConfig.js";
import ApprovalRequest from "../models/ApprovalRequest.js";
import { AppError } from "../middleware/errorHandler.js";
import { sendSuccess } from "../utils/response.js";
import { logActivity } from "../utils/activityLogger.js";
import { getOrCreateSiteConfig } from "../utils/siteConfig.js";
import ENTITY_MAP from "../utils/entityMap.js";
import { parsePagination, paginateQuery } from "../utils/pagination.js";
import { deleteAttachments } from "../services/cloudinary.js";
import {
  isValidEmail,
  isValidObjectId,
  validateTextField,
} from "../validators/validate.js";

const DEFAULT_AVATAR_URL =
  "https://ui-avatars.com/api/?background=0D1429&color=22D3EE&name=Admin";

function normalizeClerkProvisioningError(err) {
  const status = Number(err?.status || err?.statusCode);
  const clerkErrors = Array.isArray(err?.errors) ? err.errors : [];
  const duplicateEmail = status === 409 || clerkErrors.some((item) =>
    ["form_identifier_exists", "email_address_exists"].includes(item?.code)
  );

  if (duplicateEmail) {
    return new AppError("A user with this email already exists", 409);
  }

  // Surface the exact Clerk error code and message
  const clerkErrorCode = clerkErrors.find((item) => item?.code)?.code || null;
  const clerkErrorMessage = clerkErrors.find((item) => item?.message)?.message || null;

  if (status === 400 || status === 422) {
    // Provide detailed error information from Clerk
    if (clerkErrorCode) {
      // Map known Clerk error codes to user-friendly messages
      const errorMap = {
        "password_is_too_short": "Password must be at least 8 characters",
        "password_has_been_found_in_breach": "Password has been found in a data breach. Please choose a different password.",
        "password_does_not_meet_requirements": "Password does not meet the required complexity standards",
        "form_identifier_exists": "A user with this email already exists",
        "email_address_exists": "A user with this email already exists",
      };
      const mappedMessage = errorMap[clerkErrorCode] || clerkErrorMessage || "Clerk rejected the admin account details";
      return new AppError(mappedMessage, 400);
    }
    return new AppError(clerkErrorMessage || "Clerk rejected the admin account details", 400);
  }
  return new AppError("Unable to provision the admin account with Clerk", 502);
}

async function callClerkProvisioning(operation) {
  try {
    return await operation();
  } catch (err) {
    throw normalizeClerkProvisioningError(err);
  }
}

/* ==================== SITE SETTINGS (Owner Only) ==================== */

export async function getSetting(_req, res) {
  const config = await getOrCreateSiteConfig();
  return sendSuccess(res, config);
}

export async function updateSetting(req, res) {
  const rawLimits = req.body?.limits || req.body || {};
  const allowedKeys = ["projects", "certificates", "experience", "blogs"];
  const updates = {};

  for (const key of allowedKeys) {
    if (rawLimits[key] === undefined) continue;
    const num = Number(rawLimits[key]);
    if (!Number.isInteger(num) || num < 1 || num > 50) {
      throw new AppError(`Limit for "${key}" must be an integer between 1 and 50`, 400);
    }
    updates[`limits.${key}`] = num;
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError("Provide at least one display limit to update", 400);
  }

  updates.updatedBy = req.user._id;

  const config = await SiteConfig.findOneAndUpdate(
    { key: "default" },
    { $set: updates, $setOnInsert: { key: "default" } },
    { new: true, upsert: true, runValidators: true }
  );

  await logActivity({
    actor: req.user,
    actionType: "update",
    entityType: "SiteConfig",
    summary: `Updated display limits (${Object.entries(updates)
      .filter(([k]) => k.startsWith("limits."))
      .map(([k, v]) => `${k.replace("limits.", "")}=${v}`)
      .join(", ")})`,
  });

  return sendSuccess(res, config);
}

/* ==================== APPROVALS QUEUE (Owner Only) ==================== */

export async function listApprovals(req, res) {
  const statusFilter = req.query.status;
  const queryObj = {};
  if (["pending", "approved", "rejected"].includes(statusFilter)) {
    queryObj.status = statusFilter;
  }
  const { page, limit } = parsePagination(req.query);
  const { items, meta } = await paginateQuery(
    ApprovalRequest.find(queryObj).sort({ createdAt: -1 }),
    { page, limit }
  );
  return sendSuccess(res, items, { meta });
}

export async function approveRequest(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) throw new AppError("Invalid approval request ID", 400);

  const request = await ApprovalRequest.findById(id);
  if (!request) throw new AppError("Approval request not found", 404);
  if (request.status !== "pending") {
    throw new AppError(`Approval request is already ${request.status}`, 409);
  }

  const entry = ENTITY_MAP[request.targetType];
  if (!entry) {
    throw new AppError(`Unsupported targetType: ${request.targetType}`, 400);
  }

  const doc = await entry.Model.findById(request.targetId);
  if (doc) {
    const assets = entry.getAssets(doc);
    await entry.Model.deleteOne({ _id: doc._id });
    await deleteAttachments(assets);
  }

  request.status = "approved";
  request.reviewedBy = {
    userId: req.user._id,
    name: req.user.name,
  };
  request.reviewedAt = new Date();
  await request.save();

  await logActivity({
    actor: req.user,
    actionType: "approve_delete",
    entityType: entry.entityType,
    summary: `Approved deletion of ${request.targetType} "${request.targetTitle}"`,
  });

  return sendSuccess(res, request);
}

export async function rejectRequest(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) throw new AppError("Invalid approval request ID", 400);

  const request = await ApprovalRequest.findById(id);
  if (!request) throw new AppError("Approval request not found", 404);
  if (request.status !== "pending") {
    throw new AppError(`Approval request is already ${request.status}`, 409);
  }

  const entry = ENTITY_MAP[request.targetType];
  if (!entry) {
    throw new AppError(`Unsupported targetType: ${request.targetType}`, 400);
  }

  await entry.Model.findByIdAndUpdate(request.targetId, {
    $set: { status: "active", requestedBy: null },
  });

  request.status = "rejected";
  request.reviewedBy = {
    userId: req.user._id,
    name: req.user.name,
  };
  request.reviewedAt = new Date();
  await request.save();

  await logActivity({
    actor: req.user,
    actionType: "reject_delete",
    entityType: entry.entityType,
    summary: `Rejected deletion of ${request.targetType} "${request.targetTitle}"`,
  });

  return sendSuccess(res, request);
}

/* ==================== ADMIN USER MANAGEMENT (Owner Only, Role Locked to "admin") ==================== */

export async function listUsers(req, res) {
  const { page, limit } = parsePagination(req.query);
  const { items, meta } = await paginateQuery(
    User.find({}).sort({ role: -1, createdAt: -1 }),
    { page, limit }
  );
  return sendSuccess(res, items, { meta });
}

export async function createAdminUser(req, res) {
  const body = req.body || {};

  // Strictly forbid creating or escalating to "owner"
  if (body.role !== undefined && body.role !== "admin") {
    throw new AppError('Role is locked to "admin". Cannot create an owner account.', 403);
  }

  const nameCheck = validateTextField(body.name, { label: "Name", min: 2, max: 100 });
  if (!nameCheck.ok) throw new AppError(nameCheck.error, 400);

  if (!isValidEmail(body.email)) {
    throw new AppError("A valid email address is required", 400);
  }

  const hasPassword = body.password !== undefined && body.password !== null && body.password !== "";
  if (hasPassword && (typeof body.password !== "string" || body.password.length < 8)) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  const email = body.email.trim().toLowerCase();
  const existingMongo = await User.findOne({ email }).lean();
  if (existingMongo) {
    throw new AppError("A user with this email already exists", 409);
  }

  const parts = nameCheck.value.split(/\s+/);
  const firstName = parts[0];
  const lastName = parts.slice(1).join(" ") || undefined;

  let clerkUser = null;
  let createdInClerk = false;
  let metadataUpdated = false;
  let previousPublicMetadata = null;

  try {
    // Reuse existing Clerk user if pre-invited, otherwise create a new Clerk user
    const found = await callClerkProvisioning(() =>
      clerkClient.users.getUserList({ emailAddress: [email] })
    );
    const existingList = Array.isArray(found) ? found : found?.data || [];

    if (existingList.length > 0) {
      clerkUser = existingList[0];
      if (clerkUser.publicMetadata?.role === "owner") {
        throw new AppError("Cannot modify or re-provision the owner account", 403);
      }
      previousPublicMetadata = clerkUser.publicMetadata || {};
      await callClerkProvisioning(() => clerkClient.users.updateUserMetadata(clerkUser.id, {
        publicMetadata: { ...(clerkUser.publicMetadata || {}), role: "admin" },
      }));
      metadataUpdated = true;
    } else {
      const createPayload = {
        emailAddress: [email],
        firstName,
        ...(lastName ? { lastName } : {}),
        publicMetadata: { role: "admin" },
        skipPasswordRequirement: !hasPassword,
      };
      if (hasPassword) {
        createPayload.password = body.password;
      }
      clerkUser = await callClerkProvisioning(() =>
        clerkClient.users.createUser(createPayload)
      );
      createdInClerk = true;
    }

    const user = await User.create({
      clerkId: clerkUser.id,
      name: nameCheck.value,
      email,
      role: "admin", // Strictly locked
      isActive: true,
      image_url: clerkUser.imageUrl || DEFAULT_AVATAR_URL,
      createdBy: req.user._id,
    });

    await logActivity({
      actor: req.user,
      actionType: "create_admin",
      entityType: "User",
      summary: `Created admin user "${user.name}" (${user.email})`,
    });

    return sendSuccess(res, user, { statusCode: 201 });
  } catch (err) {
    // Compensating rollback if Clerk user was created and MongoDB save failed
    if (createdInClerk && clerkUser?.id) {
      try {
        await clerkClient.users.deleteUser(clerkUser.id);
      } catch (rollbackErr) {
        console.error("[users] Clerk rollback failed:", rollbackErr.message);
      }
    } else if (metadataUpdated && clerkUser?.id) {
      try {
        await clerkClient.users.updateUserMetadata(clerkUser.id, {
          publicMetadata: previousPublicMetadata,
        });
      } catch (rollbackErr) {
        console.error("[users] Clerk metadata rollback failed:", rollbackErr.message);
      }
    }
    throw err;
  }
}

export async function updateAdminUser(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) throw new AppError("Invalid user ID", 400);

  const user = await User.findById(id);
  if (!user) throw new AppError("User not found", 404);

  if (user.role === "owner") {
    throw new AppError("The owner account cannot be modified via this endpoint", 403);
  }

  const body = req.body || {};
  if (body.role !== undefined && body.role !== "admin") {
    throw new AppError('Role is locked to "admin". Cannot promote to owner.', 403);
  }

  const previousName = user.name;
  const previousActive = user.isActive;

  if (body.name !== undefined) {
    const check = validateTextField(body.name, { label: "Name", min: 2, max: 100 });
    if (!check.ok) throw new AppError(check.error, 400);
    user.name = check.value;
  }
  if (body.isActive !== undefined) {
    if (typeof body.isActive !== "boolean") {
      throw new AppError("isActive must be a Boolean", 400);
    }
    user.isActive = body.isActive;
  }

  await user.save();

  // Keep Clerk name in sync; revert MongoDB if Clerk update fails
  if (body.name !== undefined && user.name !== previousName) {
    const parts = user.name.split(/\s+/);
    try {
      await clerkClient.users.updateUser(user.clerkId, {
        firstName: parts[0],
        lastName: parts.slice(1).join(" ") || "",
      });
    } catch (err) {
      user.name = previousName;
      user.isActive = previousActive;
      await user.save();
      throw err;
    }
  }

  const actionType =
    previousActive !== user.isActive
      ? user.isActive
        ? "activate_admin"
        : "deactivate_admin"
      : "update_admin";

  await logActivity({
    actor: req.user,
    actionType,
    entityType: "User",
    summary: `Updated admin "${user.name}" (${user.email}) — active: ${user.isActive}`,
  });

  return sendSuccess(res, user);
}

export async function deleteAdminUser(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) throw new AppError("Invalid user ID", 400);

  const user = await User.findById(id);
  if (!user) throw new AppError("User not found", 404);

  if (user.role === "owner") {
    throw new AppError("The owner account cannot be deleted", 403);
  }

  const snapshot = {
    _id: user._id,
    name: user.name,
    email: user.email,
    clerkId: user.clerkId,
  };

  // Delete from Clerk first so if Clerk fails, MongoDB remains consistent
  try {
    await clerkClient.users.deleteUser(user.clerkId);
  } catch (err) {
    const isNotFound = err?.status === 404 || /not found/i.test(err?.message || "");
    if (!isNotFound) throw err;
  }

  await User.deleteOne({ _id: user._id });

  await logActivity({
    actor: req.user,
    actionType: "delete_admin",
    entityType: "User",
    summary: `Deleted admin user "${snapshot.name}" (${snapshot.email})`,
  });

  return sendSuccess(res, { deleted: true, id: snapshot._id, email: snapshot.email });
}

export default {
  getSetting,
  updateSetting,
  listApprovals,
  approveRequest,
  rejectRequest,
  listUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
};
