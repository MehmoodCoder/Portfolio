import mongoose from "mongoose";
import { attachmentSchema, userRefSchema } from "./attachmentSchema.js";

const experienceSchema = new mongoose.Schema(
  {
    roleTitle: { type: String, required: true, trim: true },
    organization: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    attachments: { type: [attachmentSchema], default: [] },
    isVisible: { type: Boolean, default: false },
    status: { type: String, enum: ["active", "pending_delete"], default: "active" },
    requestedBy: { type: userRefSchema, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Experience", experienceSchema, "experiences");
