import mongoose from "mongoose";
import { attachmentSchema, userRefSchema } from "./attachmentSchema.js";

const projectLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    url: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: (value) => {
          try {
            const parsed = new URL(value);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
          } catch {
            return false;
          }
        },
        message: "Link URL must be a valid HTTP/HTTPS URL",
      },
    },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true, trim: true, lowercase: true },
    description: { type: String, required: true, trim: true },
    caseStudyUrl: { type: String, trim: true, default: null },
    tags: { type: [{ type: String, trim: true }], default: [] },
    techStack: { type: [{ type: String, trim: true }], default: [] },
    links: { type: [projectLinkSchema], default: [] },
    attachments: {
      type: [attachmentSchema],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1,
        message: "At least 1 attachment required",
      },
    },
    demoVideo: { type: attachmentSchema, default: null },
    isVisible: { type: Boolean, default: false },
    isPinned: { type: Boolean, default: false },
    status: { type: String, enum: ["active", "pending_delete"], default: "active" },
    requestedBy: { type: userRefSchema, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Project", projectSchema, "projects");
