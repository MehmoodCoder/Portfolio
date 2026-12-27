import ActivityLog from "../models/ActivityLog.js";

/**
 * Write an immutable audit entry to `activityLogs`.
 */
export async function logActivity({ actor, actionType, entityType, summary }) {
  if (!actor || !actor._id) return null;
  try {
    return await ActivityLog.create({
      actorId: actor._id,
      actorName: actor.name,
      actorRole: actor.role,
      actionType,
      entityType,
      summary,
    });
  } catch (err) {
    console.error("[activityLog] Failed to write log entry:", err.message);
    return null;
  }
}

export default { logActivity };
