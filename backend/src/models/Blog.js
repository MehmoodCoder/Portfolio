import mongoose from "mongoose";
import { attachmentSchema, userRefSchema } from "./attachmentSchema.js";

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true, trim: true, lowercase: true },
    excerpt: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    tags: { type: [{ type: String, trim: true }], default: [] },
    attachments: { type: [attachmentSchema], default: [] },
    isVisible: { type: Boolean, default: false },
    status: { type: String, enum: ["active", "pending_delete"], default: "active" },
    requestedBy: { type: userRefSchema, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Blog", blogSchema, "blogs");
