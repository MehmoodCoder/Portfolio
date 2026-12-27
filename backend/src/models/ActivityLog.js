import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    actorName: { type: String, required: true, trim: true },
    actorRole: { type: String, enum: ["owner", "admin"], required: true },
    actionType: { type: String, required: true, trim: true },
    entityType: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model("ActivityLog", activityLogSchema, "activityLogs");
