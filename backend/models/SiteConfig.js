import mongoose from "mongoose";

const siteConfigSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    limits: {
      projects: { type: Number, default: 3, min: 1, max: 50 },
      certificates: { type: Number, default: 7, min: 1, max: 50 },
      experience: { type: Number, default: 3, min: 1, max: 50 },
      blogs: { type: Number, default: 6, min: 1, max: 50 },
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export default mongoose.model("SiteConfig", siteConfigSchema, "siteConfigs");
