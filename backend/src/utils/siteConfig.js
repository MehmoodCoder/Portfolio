import SiteConfig from "../models/SiteConfig.js";

export const DEFAULT_LIMITS = {
  projects: 3,
  certificates: 7,
  experience: 3,
  blogs: 6,
};

export async function getOrCreateSiteConfig() {
  let config = await SiteConfig.findOne({ key: "default" }).lean();
  if (!config) {
    const created = await SiteConfig.create({
      key: "default",
      limits: { ...DEFAULT_LIMITS },
    });
    config = created.toObject();
  }
  return config;
}

export default { DEFAULT_LIMITS, getOrCreateSiteConfig };
