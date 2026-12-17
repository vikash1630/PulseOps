import express from "express";

import {
  addWorkspaceMember,
  deactivateWorkspaceMember,
  getWorkspaceMemberById,
  getWorkspaceMembers,
  updateWorkspaceMemberRole
} from "../controllers/workspace.controller.js";

import authenticate from "../middleware/auth.middleware.js";
import authorizeAdmin from "../middleware/authorizeAdmin.middleware.js";
import validate from "../middleware/validate.middleware.js";

import {
  addWorkspaceMemberSchema,
  updateWorkspaceMemberRoleSchema
} from "../validators/workspace.validator.js";

const router = express.Router();

router.use(authenticate, authorizeAdmin);

router.post(
  "/members",
  validate(addWorkspaceMemberSchema),
  addWorkspaceMember
);

router.get("/members", getWorkspaceMembers);
router.get("/members/:id", getWorkspaceMemberById);
router.patch(
  "/members/:id/role",
  validate(updateWorkspaceMemberRoleSchema),
  updateWorkspaceMemberRole 
);
router.delete(
  "/members/:id",
  deactivateWorkspaceMember
);

export default router;