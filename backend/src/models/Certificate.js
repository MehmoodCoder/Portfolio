import mongoose from "mongoose";
import { attachmentSchema, userRefSchema } from "./attachmentSchema.js";

const certificateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    issuer: { type: String, required: true, trim: true },
    issueDate: { type: String, required: true, trim: true },
    credentialUrl: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator: (value) => {
          if (!value) return true;
          try {
            const parsed = new URL(value);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
          } catch {
            return false;
          }
        },
        message: "Credential URL must be a valid HTTP/HTTPS URL",
      },
    },
    tags: { type: [{ type: String, trim: true }], default: [] },
    attachments: {
      type: [attachmentSchema],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1,
        message: "At least 1 attachment required",
      },
    },
    isVisible: { type: Boolean, default: false },
    status: { type: String, enum: ["active", "pending_delete"], default: "active" },
    requestedBy: { type: userRefSchema, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Certificate", certificateSchema, "certificates");
