import "dotenv/config";
import User from "../models/User.js";
import SiteConfig from "../models/SiteConfig.js";
import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { DEFAULT_LIMITS } from "../utils/siteConfig.js";

const PRE_SEEDED_OWNER = {
  clerkId: "user_3NxcNqH6zdbLsb83ea73HGFjTCC",
  name: "Mehmood Hassan",
  email: "mehmood.mh56@gmail.com",
  role: "owner",
};

/**
 * Idempotent verification / seed script for `portfolio.Users` and `siteConfigs`.
 *
 * Security rule:
 * - Never creates a second "owner".
 * - Never promotes or escalates an existing "admin" to "owner".
 * - Exits cleanly with no writes when the owner already exists.
 */
async function seedOwner() {
  try {
    await connectDatabase();

    // Ensure default SiteConfig exists without overwriting owner customizations
    await SiteConfig.findOneAndUpdate(
      { key: "default" },
      { $setOnInsert: { key: "default", limits: { ...DEFAULT_LIMITS } } },
      { upsert: true }
    );

    const existingOwner = await User.findOne({ role: "owner" }).lean();
    if (existingOwner) {
      console.log(
        `[seedOwner] Owner already exists in Users collection — skipping creation. (${existingOwner.email} | clerkId=${existingOwner.clerkId})`
      );
      return;
    }

    // Refuse to promote an existing non-owner record
    const conflictingUser = await User.findOne({
      $or: [
        { clerkId: PRE_SEEDED_OWNER.clerkId },
        { email: PRE_SEEDED_OWNER.email },
      ],
    }).lean();

    if (conflictingUser) {
      console.error(
        `[seedOwner] Aborted: matching record exists with role="${conflictingUser.role}". Refusing to promote or create another owner.`
      );
      process.exitCode = 1;
      return;
    }

    // No owner exists yet: only insert if OWNER_IMAGE_URL is explicitly supplied via env
    const ownerImageUrl = process.env.OWNER_IMAGE_URL;
    if (!ownerImageUrl) {
      console.log(
        "[seedOwner] No owner record found in portfolio.Users. Owner is pre-seeded manually in Atlas — set OWNER_IMAGE_URL only for disaster-recovery initial bootstrap."
      );
      return;
    }

    const created = await User.create({
      clerkId: PRE_SEEDED_OWNER.clerkId,
      name: PRE_SEEDED_OWNER.name,
      email: PRE_SEEDED_OWNER.email,
      role: "owner",
      isActive: true,
      image_url: ownerImageUrl,
      createdBy: null,
    });

    console.log(`[seedOwner] Initial owner bootstrapped: ${created.email} (${created._id})`);
  } catch (err) {
    console.error("[seedOwner] Error:", err.message);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

seedOwner();
