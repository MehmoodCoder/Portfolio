import { Router } from "express";
import { requireOwner } from "../middleware/auth.js";
import {
  getSetting,
  updateSetting,
  listApprovals,
  approveRequest,
  rejectRequest,
  listUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
} from "../controllers/ownerController.js";

const router = Router();

// Display limit settings (Owner only)
router.get("/setting", requireOwner, getSetting);
router.patch("/setting", requireOwner, updateSetting);

// Delete approval queue (Owner only)
router.get("/approvals", requireOwner, listApprovals);
router.post("/approvals/:id/approve", requireOwner, approveRequest);
router.post("/approvals/:id/reject", requireOwner, rejectRequest);

// Admin user CRUD (Owner only, role strictly locked to "admin")
router.get("/users", requireOwner, listUsers);
router.post("/users", requireOwner, createAdminUser);
router.patch("/users/:id", requireOwner, updateAdminUser);
router.delete("/users/:id", requireOwner, deleteAdminUser);

export default router;
