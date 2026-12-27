import mongoose from "mongoose";
import { attachmentSchema, userRefSchema } from "./attachmentSchema.js";

const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

const resumeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    file: {
      type: attachmentSchema,
      required: true,
      validate: {
        validator: (value) =>
          Boolean(
            value &&
              value.mimeType === "application/pdf" &&
              typeof value.fileSize === "number" &&
              value.fileSize > 0 &&
              value.fileSize <= MAX_RESUME_BYTES
          ),
        message: "Resume file must be a PDF no larger than 5 MB",
      },
    },
    isVisible: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["active", "pending_delete"],
      default: "active",
    },
    requestedBy: { type: userRefSchema, default: null },
    uploadedBy: { type: userRefSchema, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Resume", resumeSchema, "resumes");
