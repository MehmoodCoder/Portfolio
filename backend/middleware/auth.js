import { getAuth } from "@clerk/express";
import User from "../models/User.js";
import { AppError } from "./errorHandler.js";

/**
 * Verifies the Clerk session/JWT (populated by `clerkMiddleware()`),
 * queries the MongoDB `Users` collection for the live user record,
 * enforces `isActive === true`, and attaches `req.user`.
 */
export async function requireAdmin(req, _res, next) {
  try {
    const auth = getAuth(req);
    const clerkId = auth?.userId;

    if (!clerkId) {
      return next(new AppError("Authentication required", 401));
    }

    const user = await User.findOne({ clerkId }).lean();
    if (!user) {
      return next(new AppError("Account is not authorized for admin access", 403));
    }
    if (!user.isActive) {
      return next(new AppError("Account is deactivated", 403));
    }
    if (user.role !== "owner" && user.role !== "admin") {
      return next(new AppError("Insufficient role permissions", 403));
    }

    req.user = {
      _id: user._id,
      clerkId: user.clerkId,
      name: user.name,
      email: user.email,
      role: user.role,
      image_url: user.image_url,
    };

    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Restricts an endpoint exclusively to the `"owner"` role.
 * Must run after `requireAdmin`.
 */
export function requireOwner(req, _res, next) {
  if (!req.user) {
    return next(new AppError("Authentication required", 401));
  }
  if (req.user.role !== "owner") {
    return next(new AppError("Owner access required", 403));
  }
  return next();
}

export default { requireAdmin, requireOwner };
