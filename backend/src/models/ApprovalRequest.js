import mongoose from "mongoose";
import { userRefSchema } from "./attachmentSchema.js";

const approvalRequestSchema = new mongoose.Schema(
  {
    targetType: {
      type: String,
      enum: ["project", "certificate", "experience", "blog", "resume"],
      required: true,
    },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    targetTitle: { type: String, required: true, trim: true },
    action: { type: String, enum: ["delete"], default: "delete" },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    requestedBy: { type: userRefSchema, required: true },
    reviewedBy: { type: userRefSchema, default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("ApprovalRequest", approvalRequestSchema, "approvalRequests");
